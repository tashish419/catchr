const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      trim: true,
    },
    emailId: {
      type: String,
      required: true,
      unique: true,
      lowerCase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false, //Password Should Not Be Returned
    },
    profilePhoto: {
      type: String,
    },
    bio: {
      type: String,
      maxlength: 500,
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
    },
    age: {
      type: Number,
    },
    experienceInYears: {
      type: Number,
      required: true,
      min: 0, //negative is not valid
    },
    gender: {
      type: String,
      required: true,
      //   enum: ["male", "female", "other", "prefer_not_to_say"],
      // custom validation: run only for new documents unless we make runValidators - true in update route handler options
      validate(value) {
        if (!["male", "female", "others"].includes(value)) {
          throw new Error("Invalid Gender");
        }
      },
    },
    skills: {
      type: [String],
    },
    github: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

const User = mongoose.model("User", userSchema);

module.exports = User;
