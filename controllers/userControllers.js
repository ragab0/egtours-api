const { request: erq, response: ers } = require("express");
const { sendList, sendItem, sendEmpty } = require("./handlers/sendFactory");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const User = require("../models/userModel");
const APIFeatures = require("../utils/apiFeatures");

/** 01) Admin Controllers (full-access) - delegated by normal users BUT with pre controlled middles */

module.exports.getUsers = catchAsync(async function (req = erq, res = ers) {
  const query = User.find();
  const features = new APIFeatures(query, req.query)
    .filter()
    .sort()
    .limitFields()
    .paginate();

  const users = await features.query;
  sendList(res, 200, "users", users);
});

module.exports.addUser = catchAsync(async function (req = erq, res = ers) {
  const user = await User.create(req.body);
  sendItem(res, 201, "user", user);
});

module.exports.getUser = catchAsync(async function (
  req = erq,
  res = ers,
  next
) {
  const { id } = req.params;
  const user = await User.findById(id);

  if (!user) {
    return next(new AppError("No user found with that ID", 404));
  }

  sendItem(res, 200, "user", user);
});

module.exports.updateUser = catchAsync(async function (req = erq, res = ers) {
  const { id } = req.params;
  const data = { ...req.body };

  // No one can change password from here (admin or normal users)
  // Will not work as expected - save middleware  will not work with findByIdAndUpdate;
  delete data["password"];
  delete data["passwordConfirm"];

  const user = await User.findByIdAndUpdate({ _id: id }, data, {
    new: true,
    runValidators: true,
  });
  if (!user) {
    return next(new AppError("No User found with that ID", 404));
  }

  sendItem(res, 200, "user", user);
});

module.exports.updatePassword = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const user = await User.findById(id).select("+password");

  if (!(await user.checkPassword(req.body.passwordCurrent, user.password))) {
    return next(new AppError("Your current password is wrong!", 401));
  }

  user.password = req.body.password;
  user.passwordConfirm = req.body.passwordConfirm;
  user.passwordLastChange = Date.now() - 1000;
  await user.save();

  sendItem(res, 200, "message", "Your password has been updated!");
});

module.exports.deleteUser = catchAsync(async function (req = erq, res = ers) {
  const { id } = req.params;
  const user = await User.findByIdAndDelete({ _id: id });

  if (!user) {
    return next(new AppError("No user found with that ID", 404));
  }

  sendEmpty(res);
});

/** 02) Mine Controllers - private - pre controled middles/aliases for admin delegation */

module.exports.getMe = catchAsync(async function (req = erq, _, next) {
  req.params.id = req.user._id;
  next();
});

module.exports.updateMe = catchAsync(async function (req = erq, _, next) {
  req.params.id = req.user._id;
  delete req.body["role"]; // normal user can't change role
  next();
});

module.exports.deleteMe = catchAsync(async function (req = erq, _, next) {
  req.params.id = req.user._id;
  next();
});

exports.updatePasswordMe = catchAsync(async (req, res, next) => {
  req.params.id = req.user._id;
  next();
});
