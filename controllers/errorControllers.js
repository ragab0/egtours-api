/**
 * where we apply somel logic to send different messages for developer && client;
 * && it is used whenever we trigger an AppError || any other error in the entire app;
 *
 */

const AppError = require("../utils/appError");
module.exports = function globalErrorController(err, req, res, next) {
  /**
   * handling the (unHandled) (internal) [programming, mongodb, other unknown errors];
   * the UNtrasted .. make them trusted as u can (in dev && prod);
   *
   */
  if (!err.isOperational) {
    if (err.name === "CastError") err = handleMongodbCastError(err);
    else if (err.code === 11000) err = handleMongodbDuplicateFieldsError(err);
    else if (err.name === "ValidationError")
      err = handleMongodbValidationError(err);
    else if (err.name === "JsonWebTokenError")
      err = handleJWTJsonWebTokenError(err);
    else if (err.name === "TokenExpiredError")
      err = handleJWTTokenExpiredError(err);
    else {
      // make it operational | trusted for (dev, pro):
      if (process.env.NODE_ENV === "development") {
        // the technical handler for devs;
        err = globalHandlerDev(err);
      } else {
        // non-technical handler which is for end-users;
        err = globalHandlerPro();
      }
    }
  }

  if (process.env.NODE_ENV === "development") {
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
      err,
      stack: err.stack,
    });
  } else {
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
  }
};

/**
 * Handle the unhaled errors:
 * 01 mongodb errors;
 * ++ global handler;
 *
 */
function handleMongodbCastError(err) {
  const message = err.message;
  return new AppError(message, 400);
}
function handleMongodbDuplicateFieldsError(err) {
  const value = err.errmsg.match(/(["'])(\\?.)*?\1/)[0];
  const message = `Duplicate field value: ${value}. Please use another value!`;
  return new AppError(message, 400);
}
function handleMongodbValidationError(err) {
  const errors = Object.values(err.errors).map((el) => el.message);
  const message = `Invalid data: ${errors.join(" - ")}`;
  return new AppError(message, 400);
}
function handleJWTJsonWebTokenError(err) {
  const message = `Invalid token: Please login first!`;
  return new AppError(message, 401);
}
function handleJWTTokenExpiredError(err) {
  const message = `Your token has been expired. Please login again!`;
  return new AppError(message, 401);
}

function globalHandlerDev(err) {
  err.statusCode = 500;
  err.status = "error from (globalHandlerDev)";
  err.isOperational = "yep";
  return err;
}
function globalHandlerPro() {
  return new AppError("Something went wrong!", 500);
}
