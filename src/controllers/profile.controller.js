const User = require("../models/user.model");
const { validateUpdateProfileData } = require("../utils/validation");
const bcrypt = require("bcrypt");
const validator = require("validator");

const profileController = async (req, res) => {
  try {
    const user = req.user;
    res.send(user);
  } catch (error) {
    console.log("Error:", error.message);
    res.status(400).send("ERROR : " + error.message);
  }
};

const updateProfileController = async (req, res) => {
  try {
    const isValid = validateUpdateProfileData(req.body);
    if (!isValid) {
      throw new Error("Invalid update fields");
    }

    const user = req.user;

    const updates = Object.keys(req.body);
    updates.forEach((key) => {
      user[key] = req.body[key];
    });

    await user.save();

    res.status(400).json({
      message: "Profile updated successfully",
    });
    console.log("logges in user: ", user);
  } catch (error) {
    console.log("Error:", error.message);
    res.status(400).send("ERROR : " + error.message);
  }
};

const updatePasswordController = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
      throw new Error("User does not exist");
    }

    const isPasswordValid = bcrypt.compare(currentPassword, user.password);

    if (!isPasswordValid) {
      throw new Error("Current Password is Incorrect");
    }

    if (!validator.isStrongPassword(newPassword)) {
      throw new Error("New Password is not strong enough");
    }
    const hashedPassword = await bcrypt.hash(
      newPassword,
      parseInt(process.env.SALT_ROUNDS),
    );

    user.password = hashedPassword;

    await user.save();

    res.status(200).json({
      message: "Password updated successfully",
      statuscode: 200,
    });
  } catch (error) {
    console.log("Error:", error.message);
    res.status(400).send("ERROR : " + error.message);
  }
};

module.exports = {
  profileController,
  updateProfileController,
  updatePasswordController,
};
