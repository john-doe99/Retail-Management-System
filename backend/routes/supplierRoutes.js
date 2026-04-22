const express = require("express");
const router = express.Router();
const Supplier = require("../models/Supplier");
const { authenticate, authorizeRoles } = require("../middleware/authMiddleware");

// Get all suppliers
router.get("/", authenticate, authorizeRoles("Admin", "Manager"), async (req, res) => {
    try {
        const suppliers = await Supplier.find().sort({ _id: -1 });
        res.json(suppliers);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add a new supplier
router.post("/", authenticate, authorizeRoles("Admin", "Manager"), async (req, res) => {
    try {
        const { name, contact, email, category } = req.body;
        const lastSupplier = await Supplier.findOne().sort({ _id: -1 });
        const newId = lastSupplier ? lastSupplier._id + 1 : 1;

        const newSupplier = new Supplier({
            _id: newId,
            name,
            contact,
            email,
            category
        });

        await newSupplier.save();
        res.status(201).json(newSupplier);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete a supplier
router.delete("/:id", authenticate, authorizeRoles("Admin", "Manager"), async (req, res) => {
    try {
        const supplierId = parseInt(req.params.id);
        const supplier = await Supplier.findByIdAndDelete(supplierId);
        
        if (!supplier) {
            return res.status(404).json({ error: "Supplier not found" });
        }
        res.json({ message: "Supplier deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
