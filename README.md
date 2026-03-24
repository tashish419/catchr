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

# Deployment

- STEP 1 : Launch instance
- STEP 2 : Connect from PowerShell
  - Go to folder where .pem is : cd "C:\Users\YourName\Downloads"
  - Fix .pem permission: run command "chmod 400 <secret>.pem"
  - Connect EC2 : run command "ssh -i "catchr-bentley.pem" ubuntu@ec2-13-60-232-197.eu-north-1. compute.amazonaws.com"
- STEP 3 : Install Node.js (via NVM):
- STEP 4 : Get Your Code:
  - git clone <repo-url>
  - cd <your-backend>
  - npm i

## Backend

- STEP 5 : Allowed ec2 instance public IP on mongodb server & Enable port :3000 of your instance
- run "npm start" on remote machine , but the problem is once the terminal is close, server stopped. So we need proccess manager(pm2)
- STEP 6 : Setup Environment Variables
  - run "nano .env"
- STEP 7 : Run App with PM2:
  - run command "npm intsall pm2 -g"(it keeps running the application 24/7 in the background)
  - run command "pm2 start npm --name "catchr" -- start"
- Useful commands:
  - In case of any failure run "pm2 logs"
  - To clear log run "pm2 flush <name>"
  - To list the proccess, run "pm2 list"
  - To stop the proccess, run "pm2 stop <name>" , for eg: pm2 stop catchr
  - To delete the proccess, run "pm2 delete <name>
- STEP 8 : Install & Configure Nginx:
  - "sudo apt update" - update package list
  - "sudo apt install nginx" - install nginx
  - "sudo systemctl start nginx" - start nginx
  - "sudo systemctl enable nginx" - enable nginx
  - "sudo systemctl status nginx" - check status
  - "sudo systemctl restart nginx" - restart nginx
- STEP 9 : Configure Reverse proxy, for eg: catchr.com:3000 => devtinder.com/api(this is known as proxy pass)
  - run command "sudo nano /etc/nginx/sites-available/default" to edit nginx config file
  - replace server{} with:
    - server {
      listen 80;
      server_name <your_public_ip>;

          location /api/ {
              proxy_pass http://localhost:3000/;
              proxy_http_version 1.1;
              proxy_set_header Upgrade $http_upgrade;
              proxy_set_header Connection 'upgrade';
              proxy_set_header Host $host;
          }

      }

  - Test before restarting nginx : "sudo nginx -t"
  - Restart : sudo systemctl restart nginx

## Frontend

- npm install -> dependencies install
- npm run build
- sudo apt update
- sudo apt install nginx
- sudo systemctl start nginx
- sudo systemctl enable nginx
- Copy code from dist to /var/www/html
- sudo scp -r dist/\* /var/www/html
- Enable port :80 of your instance(or on which frontend is running)
