const express = require("express");
const router = express.Router();
const {
  adminAddUser,
  loginUser,
  updatePassword,
  getOnlineUsers,
  logoutUser,
  getUsers,
  getUser,
  updateUser,
  deleteUser,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

// --- Public Routes ---
router.post("/login", loginUser);

// --- Protected Routes (Requires Token) ---

router.post("/logout", protect, logoutUser);
router.post("/update-password", protect, updatePassword);
router.get("/online", protect, getOnlineUsers);

// --- Admin/User Management Routes ---
router.post("/add-user", protect, adminAddUser);
router.get("/", protect, getUsers); // Get all users
router.get("/:id", protect, getUser); // Get single user
router.put("/:id", protect, updateUser); // Update user
router.delete("/:id", protect, deleteUser); // Delete user

module.exports = router;
