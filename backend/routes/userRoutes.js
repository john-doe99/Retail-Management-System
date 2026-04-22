const router = require("express").Router();
const { getUsers, addUser, updateUser, deleteUser } = require("../controllers/userController");
const { authenticate, authorizeRoles } = require("../middleware/authMiddleware");

// All staff management is Admin only
router.use(authenticate, authorizeRoles("Admin", "Manager"));

router.get("/", getUsers);
router.post("/", addUser);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

module.exports = router;
