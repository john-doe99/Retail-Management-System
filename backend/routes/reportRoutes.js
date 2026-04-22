const express = require("express");
const router = express.Router();
const { getSalesReport, getInventoryReport } = require("../controllers/reportController");
const { authenticate, authorizeRoles } = require("../middleware/authMiddleware");

router.use(authenticate, authorizeRoles("Admin", "Staff", "Manager"));

router.get("/sales", getSalesReport);
router.get("/inventory", getInventoryReport);

module.exports = router;