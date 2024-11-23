const express_ts = require("express");
const User = require("../models/userModel");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");

module.exports.getUsers = catchAsync(async function (
  req = express_ts.request,
  res = express_ts.response
) {
  const users = await User.find();

  res.status(200).json({
    status: "success",
    data: {
      users,
    },
    results: users.length,
  });
});

module.exports.getUser = catchAsync(async function (
  req = express_ts.request,
  res = express_ts.response,
  next
) {
  const { our_id } = req.params;
  const user = await User.findById(our_id);

  if (!user) {
    return next(new AppError("the user not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: {
      user,
    },
  });
});

/* using signup instead */
module.exports.addUser = catchAsync(async function (
  req = express_ts.request,
  res = express_ts.response
) {
  console.log(req.body);
  const user = await User.create(req.body);
  res.status(201).json({
    status: "success",
    data: user,
  });
},
404);

module.exports.updateUser = catchAsync(async function (
  req = express_ts.request,
  res = express_ts.response
) {
  const { our_id } = req.params;
  const newUser = req.body;
  const user = await User.findByIdAndUpdate({ _id: our_id }, newUser, {
    new: true,
  });
  res.status(200).json({
    status: "success",
    data: {
      user,
    },
  });
});

module.exports.deleteUser = catchAsync(async function (
  req = express_ts.request,
  res = express_ts.response
) {
  const { our_id } = req.params;
  const user = await User.findByIdAndDelete({ _id: our_id });
  res.status(204).json({
    status: "success",
    data: null,
  });
});
