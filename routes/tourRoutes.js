const express = require("express");
const tourControllers = require("./../controllers/tourControllers");

const router = express.Router();

router.route("/").get(tourControllers.getTours).post(tourControllers.addTour);
router.route("/stats").get(tourControllers.getTourStats);

router
  .route("/:our_id")
  .get(tourControllers.getTour)
  .patch(tourControllers.updateTour)
  .delete(tourControllers.deleteTour);

module.exports = router;
