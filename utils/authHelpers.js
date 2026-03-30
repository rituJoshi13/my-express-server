const jwt = require("jsonwebtoken");
const crypto = require("crypto");

// 1. Generate the JWT (The "Digital ID Card")
// We pass the User ID so we know who the token belongs to
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "30d", // User stays logged in for 30 days
  });
};

// 2. Generate the Random Password (The "Temporary Key")
const generateRandomPassword = () => {
  // Generates a secure 12-character string
  return crypto.randomBytes(6).toString("hex");
};

module.exports = { generateToken, generateRandomPassword };
