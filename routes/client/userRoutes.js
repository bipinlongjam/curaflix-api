const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  updateUserDetails, 
  getUserById
} = require("../../controllers/client/userController");

const upload = require("../../middleware/upload");
const { authMiddleware } = require("../../middleware/auth");

// Routes
router.post("/register", registerUser);
router.post("/login", loginUser);
router.put("/update/:id",authMiddleware, upload.single("photo"), updateUserDetails);
router.get("/user-details/:id", authMiddleware, getUserById);


module.exports = router;
