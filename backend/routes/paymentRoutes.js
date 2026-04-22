const router = require("express").Router();
const { getPayments, processPayment } = require("../controllers/paymentController");
const { authenticate, authorizeRoles } = require("../middleware/authMiddleware");

// Financials are Admin only
router.get("/", authenticate, authorizeRoles("Admin", "Manager"), getPayments);
router.post("/", authenticate, processPayment);

module.exports = router;