const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

const userAuth = async (req, res, next) => {
  try {
    const { token } = req.cookies;
    if (!token) {
      throw new Error("Token must be sent");
    }
    const decodedJWT = await jwt.verify(token, process.env.JWT_SECRET);
    const { _id } = decodedJWT;
    const user = await User.findById(_id);
    if (!user) {
      throw new Error("User does not existed");
    }
    req.user = user;
    next();
  } catch (error) {
    console.log("Error:", error.message);
    res.status(400).send("ERROR : " + error.message);
  }
};

module.exports = {
  userAuth,
};
