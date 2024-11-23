const express = require("express");
const reviewControllers = require("../controllers/reviewControllers");
const router = express.Router();

router
  .route("/")
  .get(reviewControllers.getAllReviews)
  .post(reviewControllers.createReview);
router
  .route("/:id")
  .get(reviewControllers.getReview)
  .delete(reviewControllers.deleteReview);

module.exports = router;
