const express = require("express");
const router = express.Router();
const { getProducts, addProduct, updateProduct, deleteProduct } = require("../controllers/productController");
const { authenticate, authorizeRoles } = require("../middleware/authMiddleware");

// All authenticated users can view products
router.get("/", authenticate, getProducts);

// Only Admins can modify products
router.post("/", authenticate, authorizeRoles("Admin", "Manager"), addProduct);
router.put("/:id", authenticate, authorizeRoles("Admin", "Manager"), updateProduct);
router.delete("/:id", authenticate, authorizeRoles("Admin", "Manager"), deleteProduct);

module.exports = router;