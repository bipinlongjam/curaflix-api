const express = require("express");
const upload = require("../../middleware/upload");

const {
  getAllUsers,
  getUserById,
  deleteUser,
  addUserDemographic,
  updateUser,
  createUser
} = require("../../controllers/admin/manageUserController");

const router = express.Router();

// manage website users
router.get("/", getAllUsers);
router.get("/:id", getUserById);
router.delete("/:id", deleteUser);

// UPDATE USER
router.put("/:id", upload.single("photo"), updateUser);

router.post("/adduserdemographic", addUserDemographic);

router.post("/create",upload.single("photo"), createUser);

module.exports = router;