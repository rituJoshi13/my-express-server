const User = require("../models/User");
const bcrypt = require("bcryptjs");
const {
  generateRandomPassword,
  generateToken,
} = require("../utils/authHelpers");

// ==========================================
// AUTH & ADMIN LOGIC
// ==========================================

// @desc    Admin creates a user with 12h temp password
const adminAddUser = async (req, res) => {
  const { name, email, role } = req.body; // Added name and role

  const userExists = await User.findOne({ email });
  if (userExists)
    return res.status(400).json({ message: "User already exists" });

  const rawPassword = generateRandomPassword();
  const expires = new Date();
  expires.setHours(expires.getHours() + 12);

  const user = await User.create({
    name,
    email,
    password: rawPassword,
    role: role || "user",
    isTemp: true,
    tempPasswordExpires: expires,
  });

  console.log(`NEW USER: ${email} | TEMP PASS: ${rawPassword}`);

  res.status(201).json({
    success: true,
    message: "User created and password emailed (expires in 12h).",
  });
};

// @desc    Login user & check temp password expiry
const loginUser = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user)
    return res.status(401).json({ message: "Invalid email or password" });

  if (
    user.isTemp &&
    user.tempPasswordExpires &&
    new Date() > user.tempPasswordExpires
  ) {
    return res.status(403).json({ message: "Temporary password expired." });
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch)
    return res.status(401).json({ message: "Invalid email or password" });

  user.isOnline = true;
  user.lastActive = new Date();
  await user.save();

  // Return the full profile so the UI can update immediately
  res.json({
    _id: user._id,
    name: user.name, // Added
    email: user.email,
    role: user.role, // Added
    token: generateToken(user._id),
    isTemp: user.isTemp,
  });
};

// @desc    Update password (Finalizes account)
const updatePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  // 1. Find user (req.user.id comes from 'protect' middleware)
  const user = await User.findById(req.user.id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  // 2. OPTIONAL BUT RECOMMENDED: Verify the current/temp password
  const isMatch = await user.matchPassword(oldPassword);
  if (!isMatch) {
    return res.status(401).json({ message: "Current password is incorrect" });
  }

  // 3. Update fields
  // DO NOT hash here. Let the model's pre-save hook do it.
  user.password = newPassword;
  user.isTemp = false;
  user.tempPasswordExpires = undefined; // Use undefined to remove the field

  await user.save();

  res.status(200).json({
    success: true,
    message: "Password updated! Account finalized.",
  });
};
// ==========================================
// EXISTING CRUD METHODS (From Yesterday)
// ==========================================

// @desc    Get all users
const getUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, error: "Server Error" });
  }
};

// @desc    Get single user
const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user)
      return res.status(404).json({ success: false, error: "Not found" });
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(400).json({ success: false, error: "Invalid ID" });
  }
};

// @desc    Update user details (Admin/Self)
const updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Delete user
const deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Deleted" });
  } catch (error) {
    res.status(400).json({ success: false, error: "Delete failed" });
  }
};

// @desc    Get Online Users
const getOnlineUsers = async (req, res) => {
  const onlineUsers = await User.find({ isOnline: true }).select(
    "email lastActive",
  );
  res.status(200).json({ success: true, data: onlineUsers });
};
// @desc    Logout User
const logoutUser = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (user) {
    user.isOnline = false;
    await user.save();
  }
  res.status(200).json({ message: "Logged out" });
};

// ==========================================
// EXPORTS
// ==========================================
module.exports = {
  adminAddUser,
  loginUser,
  logoutUser,
  updatePassword,
  getOnlineUsers,
  getUsers,
  getUser,
  updateUser,
  deleteUser,
};
