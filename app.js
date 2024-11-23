/**
 * App_03 (FROM SECTION 09 TO 15): Advanced refactoring && features:
 * -- advanced refactoing by [error handling, advanced data modelling]
 * -- advanced features by [auth, auth, security, ];
 *
 */

const express = require("express");
const AppError = require("./utils/appError");
const mainRouter = require("./routes/mainRoutes");
const tourRouter = require("./routes/tourRoutes");
const userRouter = require("./routes/userRoutes");
const reviewRouter = require("./routes/reviewRoutes");
const globalErrorController = require("./controllers/errorControllers");

const app = express();

/**
 * Setting up our middlwares before && including the routers middlwares
 * (which MAY ending the res-req-cycle && MAY NOT);
 * && Mounting the routes with the mounting middlware;
 */

app.use(express.json());
app.use(function (req, _, next) {
  console.log("A req coming from: " + req.url);
  next();
});

// the Mounting middlwares
app.use("/", mainRouter);
app.use("/api/v1/tours", tourRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/reviews", reviewRouter);

/**
 * Handling the unhandled routes ^^ 3
 * -- In case the life-cycle of req-res not ended .. then we'll match/catch them (in url && method) && we'll end all it:
 * -- as each route has its route handler which USUALLY ends the res-req-cycle (if not ended then it we'll catch it);
 *    will the other middlwares  that will matc;
 */
app.all("*", function (req, res, next) {
  /* 01) the old way: */
  // res.status(404).json({
  //   status: "fail",
  //   message: "Can't find on the server the: " + req.originalUrl,
  // });

  /* 02) the new way (junior): */
  // const err = new Error("Can't find on the server the: " + req.originalUrl);
  // err.statusCode = 404;
  // err.status = "fail (from globalErrorHandlerJunior)";
  // next(err);

  /* 03) the new way (senior): */
  next(new AppError("Can't find on the server the: " + req.originalUrl, 404));
});

/** Handling any error at our app by using the middlware error handler */
app.use(globalErrorController);

module.exports = app;
