const User = require("../models/user.model");
const { validateSignUpData } = require("../utils/validation");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt")

const signupController = async (req, res) => {
  try {
    //validation of data
    validateSignUpData(req.body);

    const {
      firstName,
      lastName,
      emailId,
      password,
      phoneNumber,
      experienceInYears,
      gender,
      age,
      skills,
      github,
      profilePhoto,
      bio,
    } = req.body; //IMPROVEMENT: field whitelisting

    //Encrypt the password
    const passwordHash = await bcrypt.hash(
      password,
      parseInt(process.env.SALT_ROUNDS),
    );

    //creating a new instance of the User model
    const user = new User({
      firstName,
      lastName,
      emailId,
      password: passwordHash,
      phoneNumber,
      experienceInYears,
      gender,
      age,
      skills,
      github,
      profilePhoto,
      bio,
    });

    const savedUser = await user.save();
    console.log("user data", savedUser);
    res.status(201).send("User created successfully");
  } catch (error) {
    console.log("Error:", error.message);
    res.status(400).send("ERROR : " + error.message);
  }
};

const loginController = async (req, res) => {
  try {
    //validate the user
    const { emailId, password } = req.body;

    const user = await User.findOne({ emailId }).select("+password");
    if (!user) {
      throw new Error("Invalid credentials");
    }

    const isPasswordValid = await user.validatePassword(password);
    if (isPasswordValid) {
      //create jwt token using schema method
      const token = await user.getJWT();

      //set token in cookie
      res.cookie("token", token, {
        expires: new Date(Date.now() + 8 * 3600000),
      });

      res.send("Login Successful");
    } else {
      throw new Error("Invalid credentials");
    }
  } catch (error) {
    console.log("Error:", error.message);
    res.status(400).send("ERROR : " + error.message);
  }
};

const logoutController = async (req, res) => {
  try {
    res.clearCookie("token");
    res.status(200).send("Logout successfully!");
  } catch (error) {
    console.log("Error:", error.message);
    res.status(400).send("ERROR : " + error.message);
  }
};

module.exports = {
  signupController,
  loginController,
  logoutController,
};
