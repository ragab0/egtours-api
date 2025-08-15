const express = require("express");
const authControllers = require("./../controllers/authControllers");
const userControllers = require("./../controllers/userControllers");

const router = express.Router();

/** 01) Public routes */
router.route("/signup").post(authControllers.signup);
router.route("/login").post(authControllers.login);
router.route("/logout").post(authControllers.logout);
router.route("/forgot-password").post(authControllers.forgotPassword);
router.route("/reset-password/:token").post(authControllers.resetPassword);

/** 02) Private routes - me - delegated to admin routes */
router.use(authControllers.protect);
router
  .route("/me")
  .get(userControllers.getMe, userControllers.getUser)
  .patch(userControllers.updateMe, userControllers.updateUser)
  .delete(userControllers.deleteMe, userControllers.deleteUser);
router
  .route("/me/password")
  .patch(userControllers.updatePasswordMe, userControllers.updatePassword);

/** 03) Admin routes */
router.use(authControllers.assignableTo("admin"));
router.route("/").get(userControllers.getUsers).post(userControllers.addUser);

router
  .route("/:id")
  .get(userControllers.getUser)
  .patch(userControllers.updateUser)
  .delete(userControllers.deleteUser);
router.route("/:id/password").patch(userControllers.updatePassword);

module.exports = router;
