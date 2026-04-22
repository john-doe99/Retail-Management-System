import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api/axios";

export default function OrderDetails() {
    const { id } = useParams();
    const [items, setItems] = useState([]);
    const [order, setOrder] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        // Fetch Order Info
        API.get("/orders")
            .then((res) => {
                const found = res.data.find(o => o._id.toString() === id);
                setOrder(found);
            })
            .catch(err => console.log(err));

        // Fetch Items in this Order
        API.get(`/order-items?order_id=${id}`)
            .then((res) => setItems(res.data))
            .catch((err) => console.log("Error fetching order items:", err));
    }, [id]);

    return (
        <div style={{ padding: "40px", fontFamily: "sans-serif", backgroundColor: "#f4f7f6", minHeight: "100vh" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
                <h1 style={{ margin: 0, color: "#333" }}>Order Details #{id}</h1>
                <button 
                    onClick={() => navigate("/orders")}
                    style={{ padding: "10px 20px", backgroundColor: "#1890ff", color: "white", border: "none", borderRadius: "8px", fontWeight: "bold", cursor: "pointer" }}
                >
                    Back to Orders
                </button>
            </div>

            {order && (
                <div style={{ backgroundColor: "white", padding: "20px", borderRadius: "12px", marginBottom: "20px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "20px" }}>
                        <div>
                            <p style={{ color: "#888", margin: "0 0 5px 0", fontSize: "0.9rem" }}>Customer</p>
                            <p style={{ margin: 0, fontWeight: "bold" }}>{order.customer_name || "Unknown"}</p>
                        </div>
                        <div>
                            <p style={{ color: "#888", margin: "0 0 5px 0", fontSize: "0.9rem" }}>Date</p>
                            <p style={{ margin: 0, fontWeight: "bold" }}>{new Date(order.order_date).toLocaleString()}</p>
                        </div>
                        <div>
                            <p style={{ color: "#888", margin: "0 0 5px 0", fontSize: "0.9rem" }}>Total Amount</p>
                            <p style={{ margin: 0, fontWeight: "900", color: "#eb2f96", fontSize: "1.2rem" }}>₹{order.total_amount}</p>
                        </div>
                    </div>
                </div>
            )}

            <div style={{ backgroundColor: "white", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                    <thead>
                        <tr style={{ backgroundColor: "#4a7bb7", color: "white" }}>
                            <th style={{ padding: "15px" }}>Product</th>
                            <th style={{ padding: "15px" }}>Category</th>
                            <th style={{ padding: "15px" }}>Unit Price</th>
                            <th style={{ padding: "15px" }}>Quantity</th>
                            <th style={{ padding: "15px" }}>Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item, index) => (
                            <tr key={item._id || index} style={{ borderBottom: "1px solid #eee" }}>
                                <td style={{ padding: "15px", fontWeight: "bold" }}>{item.product_id?.name}</td>
                                <td style={{ padding: "15px", color: "#666" }}>{item.product_id?.category}</td>
                                <td style={{ padding: "15px" }}>₹{item.price}</td>
                                <td style={{ padding: "15px" }}>{item.quantity}</td>
                                <td style={{ padding: "15px", fontWeight: "bold" }}>₹{item.price * item.quantity}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {items.length === 0 && (
                    <div style={{ padding: "40px", textAlign: "center", color: "#999" }}>
                        No items found for this order.
                    </div>
                )}
            </div>
        </div>
    );
}
