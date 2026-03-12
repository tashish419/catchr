const express = require("express");
const User = require("../models/user.model");
const bcrypt = require("bcrypt");
const router = express.Router();
const jwt = require("jsonwebtoken");
const { validateSignUpData } = require("../utils/validation");
const {
  signupController,
  loginController,
  logoutController,
} = require("../controllers/auth.controller");

router.post("/signup", signupController);
router.post("/login", loginController);
router.post("/logout", logoutController);

module.exports = router;
