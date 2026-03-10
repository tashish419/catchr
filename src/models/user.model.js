const mongoose = require("mongoose");
const validator = require("validator");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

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
      lowercase: true,
      trim: true,
      validate(value) {
        if (!validator.isEmail(value)) {
          throw new Error("Inavlid email address " + value);
        }
      },
    },
    password: {
      type: String,
      required: true,
      select: false, //Password Should Not Be Returned
      validate(value) {
        if (!validator.isStrongPassword(value)) {
          throw new Error("Enter a Strong Password " + value);
        }
      },
    },
    profilePhoto: {
      type: String,
      default: "", //IMPROVEMENT: Better to allow empty values
      validate(value) {
        if (value && !validator.isURL(value)) {
          throw new Error("Invalid photo URL");
        }
      },
    },
    bio: {
      type: String,
      maxlength: 500,
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
      validate(value) {
        if (!validator.isMobilePhone(value, "en-IN")) {
          throw new Error("Invalid phone number");
        }
      },
    },
    age: {
      type: Number,
      min: 18,
    },
    experienceInYears: {
      type: Number,
      required: true,
      min: 0, //negative is not valid
      max: 50,
    },
    gender: {
      type: String,
      required: true,
      enum: ["male", "female", "other"],
      // custom validation: run only for new documents unless we make runValidators - true in update route handler options
      // validate(value) {
      //   if (!["male", "female", "others"].includes(value)) {
      //     throw new Error("Invalid Gender");
      //   }
      // },
    },
    skills: {
      type: [String],
      default: [], //IMPROVEMENT: Add default values for optional fields
    },
    github: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

//Schema methods
userSchema.methods.getJWT = async function () {
  const user = this; //this refers to the instance of User model
  const token = await jwt.sign({ _id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  return token;
};

userSchema.methods.validatePassword = async function (passwordInputByUser) {
  const user = this;
  const passwordHash = user.password;
  const isPasswordValid = await bcrypt.compare(
    passwordInputByUser,
    passwordHash,
  );
  return isPasswordValid;
};
const User = mongoose.model("User", userSchema);

module.exports = User;
