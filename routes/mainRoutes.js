const express = require("express");
const mainControllers = require("../controllers/mainControllers");

const router = express.Router();

router.get("/", mainControllers.rootHandler);

module.exports = router;
