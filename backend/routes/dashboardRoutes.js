const express = require("express");
const router = express.Router();
const { getDashboardStats, getProfitStats } = require("../controllers/dashboardController");
const { authenticate, authorizeRoles } = require("../middleware/authMiddleware");

// Dashboard stats for Admin, Manager, and Staff
router.get("/stats", authenticate, authorizeRoles("Admin", "Manager", "Staff"), getDashboardStats);

// Profit chart data for Admin and Manager
router.get("/profit", authenticate, authorizeRoles("Admin", "Manager"), getProfitStats);

module.exports = router;

