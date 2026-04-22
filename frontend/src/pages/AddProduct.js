import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../api/axios";

export default function AddProduct() {
    const [formData, setFormData] = useState({
        name: "",
        category: "",
        price: "",
        cost_price: "",
        stock: "",
        initial_stock: ""
    });
    const [isEdit, setIsEdit] = useState(false);
    const [productId, setProductId] = useState(null);

    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const id = queryParams.get("id");
        if (id) {
            setIsEdit(true);
            setProductId(id);
            fetchProduct(id);
        }
    }, [location]);

    const fetchProduct = (id) => {
        API.get("/products")
            .then((res) => {
                const product = res.data.find(p => p._id.toString() === id.toString());
                if (product) {
                    setFormData({
                        name: product.name,
                        category: product.category,
                        price: product.price,
                        cost_price: product.cost_price || "",
                        stock: product.stock,
                        initial_stock: product.initial_stock || product.stock || ""
                    });
                }
            })
            .catch((err) => console.log("Error fetching product details:", err));
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (isEdit) {
            API.put(`/products/${productId}`, formData)
                .then(() => {
                    alert("Product updated successfully!");
                    navigate("/products");
                })
                .catch((err) => {
                    console.log(err);
                    alert(err.response?.data?.message || "Error updating product");
                });
        } else {
            API.post("/products", formData)
                .then(() => {
                    alert("Product added successfully!");
                    navigate("/products");
                })
                .catch((err) => {
                    console.log(err);
                    alert(err.response?.data?.message || "Error adding product");
                });
        }
    };

    return (
        <div style={{ padding: "40px", fontFamily: "sans-serif", backgroundColor: "#f4f7f6", minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div style={{ backgroundColor: "white", padding: "40px", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", width: "100%", maxWidth: "500px" }}>
                <h1 style={{ textAlign: "center", color: "#333", marginBottom: "30px" }}>{isEdit ? "Edit Product" : "Add New Product"}</h1>
                
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: "20px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold", color: "#555" }}>Product Name</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "1rem" }}
                            placeholder="Enter product name"
                        />
                    </div>

                    <div style={{ marginBottom: "20px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold", color: "#555" }}>Category</label>
                        <input
                            type="text"
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            required
                            style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "1rem" }}
                            placeholder="Enter category"
                        />
                    </div>

                    <div style={{ marginBottom: "20px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold", color: "#555" }}>Selling Price (₹)</label>
                        <input
                            type="number"
                            name="price"
                            value={formData.price}
                            onChange={handleChange}
                            required
                            style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "1rem" }}
                            placeholder="Enter selling price"
                        />
                    </div>

                    <div style={{ marginBottom: "20px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold", color: "#555" }}>Cost Price (₹)</label>
                        <input
                            type="number"
                            name="cost_price"
                            value={formData.cost_price}
                            onChange={handleChange}
                            required
                            style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "1rem" }}
                            placeholder="Enter original buying price"
                        />
                    </div>

                    <div style={{ marginBottom: "20px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold", color: "#555" }}>Current Stock</label>
                        <input
                            type="number"
                            name="stock"
                            value={formData.stock}
                            onChange={handleChange}
                            required
                            style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "1rem" }}
                            placeholder="Enter current stock"
                        />
                    </div>

                    <div style={{ marginBottom: "30px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold", color: "#555" }}>Initial Stock Quantity</label>
                        <input
                            type="number"
                            name="initial_stock"
                            value={formData.initial_stock}
                            onChange={handleChange}
                            required
                            style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "1rem" }}
                            placeholder="Enter original stock quantity"
                        />
                    </div>

                    <div style={{ display: "flex", gap: "10px" }}>
                        <button
                            type="submit"
                            style={{ flex: 1, padding: "14px", backgroundColor: "#1890ff", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold", fontSize: "1rem" }}
                        >
                            {isEdit ? "Update Product" : "Create Product"}
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate("/products")}
                            style={{ flex: 1, padding: "14px", backgroundColor: "#f0f0f0", color: "#333", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold", fontSize: "1rem" }}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
