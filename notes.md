# Best Practices:

- GET requests should NOT use req.body. GET requests should use query params.
- findByIdAndDelete() returns:
  null if not found,
  Document if deleted
  It does NOT return array.
- You must whitelist allowed update fields.
- Always take userId from params, query, not from the body for updates and all
- Password Should Not Be Returned, so make select : false in schema
- Three layers of validation :
  1.  Request validation - validate incoming request (create utility)
  2.  Business logic validation - enforce application rules at service layer
  3.  Data validation (Schema level) - to protect DB from getting polluted

- Field whitelisting: Instead of accepting the entire body, explicitly allow fields
- separate APIs by domain: because it maps well to controllers/modules
  for example :
  controllers/
  auth.controller.js
  profile.controller.js
  user.controller.js
  connectionRequest.controller.js

- After password update Invalidate existing sessions(User must login again) - clear cookie
- **NOTE: MongoDB automatically apply indexing to the field if unique is true**
- Anytime you send a response early:
  res.send()
  res.json()
  res.status(...).json()
  ➡️ Always use **return**, Because res.send()/res.json() does not stop execution, and without return it can lead to multiple responses and 'headers already sent' errors

- Always create **schema methods** wherever possible, for example:
  1. Create userSchema methods to validate password, to create jwt for particular.
     How would you find the oppurtinity?

- **Prevents XSS access to the token**
  - When setting cookies for login:

```javascript
res.cookie("token", token, {
  httpOnly: true,
  secure: true, // enable in production
  sameSite: "strict",
});
```

# Schema methods

- In mongoose, every model is a class and every document is an instance of that class.
- Schema methods are customs functions that attched to the schema so that every document created from that schema can use that function
- They are useful when you want logic related to a document to live inside the model itself instead of writing the logic everywhere in your controllers.
- For example :

```javaScript

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  password: String
});

// defining schema method
userSchema.methods.getFullName = function () {
  return this.firstName + " " + this.lastName;
};

const User = mongoose.model("User", userSchema);

```

- methods → object where we define custom functions
- this → refers to the current document

## How to Use it?

```javaScript
const user = await User.findOne({ firstName: "Ashish" });

const name = user.getFullName();

```

## Real word examples :

- Example 1 : password validation
- Example 2 : getJWT

```javaScript

const bcrypt = require("bcrypt");

userSchema.methods.validatePassword = async function (passwordInputByUser) {
  const user = this;

  const isPasswordValid = await bcrypt.compare(
    passwordInputByUser,
    user.password
  );

  return isPasswordValid;
};

```

## Why Schema Methods Are Used?

1. Keep business logic inside the model
2. Clean, reusable, readable code
3. Prevents duplicate logic in controllers

## Schema Methods vs Static Methods

**Feature** : **Schema Methods** : **Static Methods**
Attached to : Document : Model
Called using : user.method() : User.method()
Example : validatePassword : findByEmail

# REF & populate

- ref is used for refernce and populate is to decide what to be sent in place of refrenced id.

# catchr APIs

## auth

- POST /auth/signup
- POST /auth/login
- POST /auth/logout

## profile

- GET /profile
- PATCH /profile/edit
- PATCH /profile/password

## user

- GET /users/feed
- GET /users/requests
- GET /users/connections

## connectionRequest

- POST /request/send/:status/:userId
- POST /request/review/accepted/:requestId
- POST /request/review/rejected/:requestId
