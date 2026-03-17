const validator = require("validator");

const validateSignUpData = (data) => {
  const { firstName, emailId, password } = data;

  if (!firstName || firstName.trim().length < 2) {
    throw new Error("First name is not valid!");
  }
  if (!validator.isEmail(emailId)) {
    throw new Error("Email is not valid!");
  }
  if (!validator.isStrongPassword(password)) {
    throw new Error(
      "Password must contain 8 chars, uppercase, lowercase, number, symbol",
    );
  }
};

const validateUpdateProfileData = (data) => {
  const allowedUpdateFields = [
    "firstName",
    "lastName",
    "profilePhoto",
    "bio",
    "age",
    "experienceInYears",
    "gender",
    "skills",
    "github",
  ];

  const isEditValid = Object.keys(data).every((field) =>
    allowedUpdateFields.includes(field),
  );

  return isEditValid
};

module.exports = {
  validateSignUpData,
  validateUpdateProfileData,
};
