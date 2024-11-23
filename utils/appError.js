class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.message = message;
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith(4)
      ? "fail (from AppError)"
      : "error (from AppError)";
    this.isOperational = true;
    // it is needed to different the operational && programming errors || bugs,
    // as we'll send the operational errors messages back to the client;
    // each instance has the .stack prop that we can use it to trace the code && to know where it is exactly happen;
  }
}

module.exports = AppError;
