const express = require("express");
const router = express.Router();
const { userAuth } = require("../middlewares/auth.middleware");

router.post("/sendConnectionRequest", userAuth, async (req, res) => {
  try {
    const user = req.user;
    res.send(user.firstName + " Connection request sent!");
  } catch (error) {
    console.log("Error:", error.message);
    res.status(400).send("ERROR : " + error.message);
  }
});

module.exports = router;
