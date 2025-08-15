const express = require("express");
const cookieParser = require("cookie-parser");

const AppError = require("./utils/appError");
const mainRouter = require("./routes/mainRoutes");
const tourRouter = require("./routes/tourRoutes");
const userRouter = require("./routes/userRoutes");
const reviewRouter = require("./routes/reviewRoutes");
const globalErrorController = require("./controllers/handlers/errorControllers");

const app = express();

/* Setting up the neccessery app's middlwares; */

app.use(cookieParser()); // Cookie parser;
app.use(express.json()); // Body parser;

// App logger;
app.use(function (req, _, next) {
  console.log("A request from: " + req.url);
  next();
});

// Mounting routes;
app.use("/", mainRouter);
app.use("/api/v1/tours", tourRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/reviews", reviewRouter);

// Global routes handler (un-finished res-req-cycle);
app.all("*", function (req, res, next) {
  next(new AppError("Can't find: " + req.originalUrl, 404));
});

// Global error handler, 4 params (error-first);
app.use(globalErrorController);

module.exports = app;
