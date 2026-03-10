const express = require("express");
const router = express.Router();
const { userAuth } = require("../middlewares/auth.middleware");
const { profileController } = require("../controllers/profile.controller");

router.get("/", userAuth, profileController);

module.exports = router;
