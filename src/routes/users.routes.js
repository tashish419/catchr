const express = require("express");
const User = require("../models/user.model");
const { userAuth } = require("../middlewares/auth.middleware");
const router = express.Router();

router.get("/users/feed", userAuth, async (req, res) => {
  try {
    const users = await User.find({});
    if (users.length === 0) {
      res.status(404).send("No user found");
    } else {
      console.log(users);
      res.status(200).send(users);
    }
  } catch (error) {
    console.log("Error:", error.message);
    res.status(400).send("Error occurs while fetching users" + error.message);
  }
});

module.exports = router;
