const express = require("express");
const authControllers = require("./../controllers/authControllers");
const userControllers = require("./../controllers/userControllers");

const router = express.Router();

/**
 * special endpoints - is they are follow/fit 100% the REST philosophy ???;
 *
 */

router.route("/signup").post(authControllers.signup);
router.route("/login").post(authControllers.login);
router.route("/logout").post(authControllers.logout);

/**
 * FOR the administrator:
 * >> follows 100% the REST arch:
 *    as the name of the URL has nothing to do with the used action;
 */

router
  .route("/")
  .get(
    authControllers.protect,
    authControllers.assignableTo("admin", "legend"),
    userControllers.getUsers
  )
  .post(userControllers.addUser);

router
  .route("/:our_id")
  .get(userControllers.getUser)
  .patch(
    authControllers.protect,
    authControllers.assignableTo("admin", "legend"),
    userControllers.updateUser
  )
  .delete(
    authControllers.protect,
    authControllers.assignableTo("admin", "legend"),
    userControllers.deleteUser
  );

module.exports = router;
