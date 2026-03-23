const express = require("express");
const User = require("../models/user.model");
const { userAuth } = require("../middlewares/auth.middleware");
const {
  userFeedController,
  requestsController,
  connectionsController,
} = require("../controllers/user.controller");
const router = express.Router();

router.get("/feed", userAuth, userFeedController);
router.get("/requests", userAuth, requestsController);
router.get("/connections", userAuth, connectionsController);

module.exports = router;
