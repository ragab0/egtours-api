const express = require("express");
const reviewControllers = require("../controllers/reviewControllers");
const authControllers = require("../controllers/authControllers");
const router = express.Router({ mergeParams: true });

router
  .route("/")
  .get(reviewControllers.getAllReviews)
  .post(
    authControllers.protect,
    authControllers.assignableTo("user"),
    reviewControllers.addReview
  );

// get all my reviews
router
  .route("/mine")
  .get(
    authControllers.protect,
    authControllers.assignableTo("user"),
    reviewControllers.filterAllMine,
    reviewControllers.getAllReviews
  );

router
  .route("/:id")
  .get(reviewControllers.getReview)
  .patch(
    authControllers.protect,
    authControllers.assignableTo("user", "admin"),
    reviewControllers.updateReview
  )
  .delete(
    authControllers.protect,
    authControllers.assignableTo("user", "admin"),
    reviewControllers.deleteReview
  );

module.exports = router;
