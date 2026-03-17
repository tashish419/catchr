const express = require("express");
const router = express.Router();
const { userAuth } = require("../middlewares/auth.middleware");
const {
  profileController,
  updateProfileController,
  updatePasswordController,
} = require("../controllers/profile.controller");

router.get("/", userAuth, profileController);
router.post("/edit", userAuth, updateProfileController);
router.post("/password", userAuth, updatePasswordController);

module.exports = router;
