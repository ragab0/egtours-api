const express = require("express");
const authControllers = require("./../controllers/authControllers");
const tourControllers = require("./../controllers/tourControllers");
const reviewRouter = require("./../routes/reviewRoutes");

const router = express.Router();

/** Delegations */
router.use("/:tourId/reviews", reviewRouter);

/** Special Routes */
router.route("/stats").get(tourControllers.getTourStats);
router
  .route("/top-5")
  .get(tourControllers.aliasTopTours, tourControllers.getTours);

/** CRUD */
router
  .route("/")
  .get(tourControllers.getTours)
  .post(
    authControllers.protect,
    authControllers.assignableTo("admin"),
    tourControllers.addTour
  );

router
  .route("/:id")
  .get(tourControllers.getTour)
  .patch(
    authControllers.protect,
    authControllers.assignableTo("admin"),
    tourControllers.updateTour
  )
  .delete(
    authControllers.protect,
    authControllers.assignableTo("admin"),
    tourControllers.deleteTour
  );

module.exports = router;
