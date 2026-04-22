const router = require("express").Router();
const { createOrder, getOrders, deleteOrder, updateOrderStatus, cancelOrder, searchOrders } = require("../controllers/orderController");
const { authenticate, authorizeRoles } = require("../middleware/authMiddleware");

router.post("/", authenticate, createOrder);
router.get("/", authenticate, getOrders); // getOrders now handles internal filtering
router.get("/search", authenticate, authorizeRoles("Admin", "Staff", "Manager"), searchOrders);
router.put("/:id/cancel", authenticate, cancelOrder); // Added cancel endpoint
router.put("/:id/status", authenticate, authorizeRoles("Admin", "Staff", "Manager"), updateOrderStatus);
router.delete("/:id", authenticate, deleteOrder);

module.exports = router;