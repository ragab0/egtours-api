const AppError = require("../../utils/appError");

function handleMongodbCastError(err) {
  const message = err.message;
  return new AppError(message, 400);
}

function handleMongodbDuplicateFieldsError(err) {
  const entries = Object.entries(err.keyValue);
  const formatted = entries
    .map(([key, value]) => `${key} "${value}"`)
    .join(" and ");

  const message = `${formatted} already exists!`;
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

module.exports = function globalErrorController(err, _, res, _) {
  let productionErr = new AppError(err.message, err.statusCode || 500);

  /* Handle MASSAGE OF non-operational [programming, mongodb, unknown,] errors for PRODUCTION view */

  if (!err.isOperational) {
    if (err.name === "CastError") productionErr = handleMongodbCastError(err);
    else if (err.code === 11000)
      productionErr = handleMongodbDuplicateFieldsError(err);
    else if (err.name === "ValidationError")
      productionErr = handleMongodbValidationError(err);
    else if (err.name === "JsonWebTokenError")
      productionErr = handleJWTJsonWebTokenError(err);
    else if (err.name === "TokenExpiredError")
      productionErr = handleJWTTokenExpiredError(err);
    else productionErr.message = "Something went very wrong!";
  }

  const PRODUCTION_VERSION = {
    status: productionErr.status,
    message: productionErr.message,
  };

  if (process.env.NODE_ENV === "development") {
    /* return full error in development mode */
    return res.status(productionErr.statusCode).json({
      PRODUCTION_VERSION,
      DEV_VERSION: {
        fullMessage: err.message,
        fullErr: err,
        fullErrStack: err.stack,
      },
    });
  } else {
    return res.status(productionErr.statusCode).json(PRODUCTION_VERSION);
  }
};
