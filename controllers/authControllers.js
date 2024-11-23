/**
 * The file of setting/checking routes permissions;
 *
 */

const { promisify } = require("util");
const ex_ts = require("express");
const dotenv = require("dotenv");
const JWT = require("jsonwebtoken");
const catchAsync = require("../utils/catchAsync");
const User = require("../models/userModel");
const AppError = require("../utils/appError");

dotenv.config({ path: "./.env" });
const { JWT_SECRET, JWT_EXPIRES_IN, NODE_ENV } = process.env;

function signToken(user = {}, expiresIn) {
  const payload = {
    id: user._id || "123456789123456789123456789",
  };
  return JWT.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

function createSendToken(user, statusCode, res = ex_ts.response) {
  const token = signToken(user);
  const jwtOptions = {
    expires: new Date(
      Date.now() + parseInt(JWT_EXPIRES_IN) * 24 * 60 * 60 * 1000
      // NOTE: a simple condition that works only with days.... till we use a time formatter;
    ),
    secure: NODE_ENV !== "development",
    httpOnly: true,
  };

  res.cookie("jwt", token, jwtOptions);
  user.password = undefined; // to -select at the result;
  res.status(statusCode).json({
    status: "success",
    token,
    data: user,
  });
}

/** AUTH 00 */
module.exports.signup = catchAsync(async function (
  req = ex_ts.request,
  res = ex_ts.response,
  next
) {
  // 1) the "param check";
  const newCleanedUserObj = {
    name: req.body.name,
    email: req.body.email,
    password: req.body.password,
    passwordConfirm: req.body.passwordConfirm,
    photo: req.body.photo,
    role: req.body.role,
  };

  // 2) the "DB process" create one;
  const user = await User.create(newCleanedUserObj);

  // 03) signing a valid token && send it back as a res;
  createSendToken(user, 201, res);
});

/** AUTH 01 */
module.exports.login = catchAsync(async function (
  req = ex_ts,
  res = ex_ts,
  next
) {
  const { email, password } = req.body;
  // 1) the "param check";
  if (!email || !password) {
    return next(new AppError("Please provide email and password!", 400));
  }

  const user = await User.findOne({ email }).select("+password");
  // 2) the "DB check" if the user is exist && the compare true;
  if (!user || !(await user.checkPassword(password, user.password))) {
    return next(new AppError("The email or password isn't correct!", 401)); //un-authorized;
  }

  // 3) Finally, signing a valid JWT && send it back as a res;
  createSendToken(user, 200, res);
});

module.exports.logout = async function (req = ex_ts, res = ex_ts, next) {};

/**
 * AUTH 02 Accessing/Protecting;
 *
 */
module.exports.protect = catchAsync(async function (
  req = ex_ts.request,
  res = ex_ts.response,
  next
) {
  console.log(req.headers);

  // 01) getting && extract the token if exist;
  let token;
  if (req.headers.authorization?.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  } else {
    return next(
      new AppError("You are not loged in! Please login to get access.", 401)
    );
  }

  // 02 verify the token otherwise.. JsonWebTokenError that will catched by our asyncCatch method;
  const decoded = await promisify(JWT.verify)(token, process.env.JWT_SECRET);
  console.log("#############", decoded);

  // 03 check if the user which the payload/id still referes to
  // like the user [not deleted, updated] from/into the db;
  const freshUser = await User.findById(decoded.id);
  if (!freshUser) {
    return next(
      new AppError("This token is no longer exist! Please login again!", 401)
    );
  }

  // 04 check if the password has been changed after the token iat;
  if (freshUser.isPasswordChangedAfter(decoded.iat)) {
    return next(
      new AppError("Password has been changed! Please login again!", 401)
    );
  }

  req.user = freshUser;
  next();
});

/**
 * Authorization/Restriction 01:
 * @param  {...string} roles
 * @returns
 */
module.exports.assignableTo = function (...roles) {
  return catchAsync(async function (
    req = ex_ts.request,
    res = ex_ts.response,
    next
  ) {
    const { role } = req.user;
    if (!roles.includes(role)) {
      return next(
        new AppError("You don't have permision to perfrom this action!", 403)
      );
    }
    next();
  });
};

/** forgotPassword */
module.exports.forgotPassword = catchAsync(async function (
  req = ex_ts.request,
  res = ex_ts.response,
  next
) {
  // 01) get users email;
  const { email } = req.body;

  // 02) check if the email is assignable to a user into the db;
  const user = await User.findOne({ email });
  if (!user) {
    return next(new AppError("The email isn't registered!", 404));
  }

  // 03) generate a random token;

  // 04) send it back into a mail as a response;
});
