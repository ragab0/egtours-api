const { promisify } = require("util");
const { sendEmpty, sendItem } = require("./handlers/sendFactory");
const JWT = require("jsonwebtoken");
const catchAsync = require("../utils/catchAsync");
const User = require("../models/userModel");
const AppError = require("../utils/appError");
const Email = require("../utils/email");

const { JWT_SECRET, JWT_EXPIRES_IN, NODE_ENV } = process.env;
const COOKIE_NAME = "egtours-jwt";

// Utility to create a token && send a res assigned by it;
const createSendToken = (user, statusCode, res) => {
  const token = JWT.sign({ id: user._id }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });

  res.cookie(COOKIE_NAME, token, {
    expires: new Date(
      Date.now() + parseInt(JWT_EXPIRES_IN) * 24 * 60 * 60 * 1000
    ),
    secure: NODE_ENV !== "development",
    httpOnly: true,
  });

  const newUser = user.toObject();
  Object.keys(newUser).forEach((key) => {
    if (key.startsWith("password")) newUser[key] = undefined;
  });

  res.status(statusCode).json({
    status: "success",
    token,
    data: {
      user: newUser,
    },
  });
};

// Utility to delete the cookie by sending an empty/wrong/expired token;
const getDeleteToken = function (res) {
  res.cookie(COOKIE_NAME, "", {
    secure: NODE_ENV !== "development",
    httpOnly: true,
  });
  return res;
};

// 01 Signup
module.exports.signup = catchAsync(async function (req, res) {
  const cleanedSchema = {
    name: req.body.name,
    email: req.body.email,
    password: req.body.password,
    passwordConfirm: req.body.passwordConfirm,
    role: !["admin"].includes(req.body.role) ? req.body.role : undefined,
  };
  const user = await User.create(cleanedSchema);
  createSendToken(user, 201, res);
});

// 02 Login
module.exports.login = catchAsync(async function (req, res, next) {
  const { email, password } = req.body;
  if (!email || !password) {
    return next(new AppError("Please provide email and password!", 400));
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.checkPassword(password, user.password))) {
    return next(new AppError("The email or password isn't correct!", 401));
  }

  createSendToken(user, 200, res);
});

// 03 Logout
module.exports.logout = catchAsync(async function (_, res) {
  res = getDeleteToken(res);
  sendEmpty(res);
});

/**
 * Protection && Authorization/Restriction;
 *
 */

module.exports.protect = catchAsync(async function (req, res, next) {
  let token;
  if (req.headers.authorization?.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.cookies[COOKIE_NAME]) {
    token = req.cookies[COOKIE_NAME];
  } else {
    return next(
      new AppError("You are not loged in! Please login to get access!", 401)
    );
  }

  const { id, iat } = await promisify(JWT.verify)(token, JWT_SECRET);
  const freshUser = await User.findById(id);
  if (!freshUser) {
    // #000000: then REMOVE the saved cookie
    res = getDeleteToken(res);
    return next(
      new AppError("This user is no longer exist! Please login again!", 401)
    );
  }
  if (freshUser.isPasswordChangedAfter(iat)) {
    // #000000: then REMOVE the saved cookie
    res = getDeleteToken(res);
    return next(
      new AppError("The password is changed recently! Please login again!", 401)
    );
  }

  // GRANT ACCESS TO PROTECTED ROUTE
  req.user = freshUser;
  next();
});

module.exports.assignableTo = function (...roles) {
  return catchAsync(async function (req, _, next) {
    const { role } = req.user;
    if (!roles.includes(role)) {
      return next(
        new AppError("You don't have permision to perfrom this action!", 403)
      );
    }
    next();
  });
};

/**
 * Passwords && Emails;
 *
 */

module.exports.forgotPassword = catchAsync(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return next(new AppError("There is no user with that email!", 404));
    // should we till him that ? or keep it a secret info && tells that we've send the email.
  }

  const resetToken = user.createPasswordResetToken();
  const resetURL = `${req.protocol}://${req.get(
    "host"
  )}/api/v1/users/reset-password/${resetToken}`;

  try {
    await new Email(user).sendPasswordReset(resetURL);
    await user.save({ validateBeforeSave: false });
    sendItem(
      res,
      200,
      "message",
      "Password reset has been sent. Check your email!"
    );
  } catch (err) {
    console.log("Failed sending email:", err);
    return next(new AppError("Failed sending the email!"), 500);
  }
});

module.exports.resetPassword = catchAsync(async (req, res, next) => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });
  if (!user) {
    return next(new AppError("Token is invalid or has expired!", 400));
  }

  user.password = req.body.password;
  user.passwordConfirm = req.body.passwordConfirm;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.passwordLastChange = Date.now() - 1000;
  await user.save();

  createSendToken(user, 200, res);
});
