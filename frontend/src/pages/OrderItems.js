import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";

export default function OrderItems() {
    const [orderItems, setOrderItems] = useState([]);

    useEffect(() => {
        API.get("/order-items")
            .then((res) => setOrderItems(res.data))
            .catch((err) => console.log("Error fetching order items:", err));
    }, []);

    return (
        <div style={{ padding: "40px", fontFamily: "sans-serif", backgroundColor: "#f4f7f6", minHeight: "100vh" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
                <h1 style={{ margin: 0, color: "#333", fontSize: "2.5rem" }}>Order Items Table</h1>
                <Link
                    to="/dashboard"
                    style={{ padding: "10px 20px", backgroundColor: "#1890ff", color: "white", textDecoration: "none", borderRadius: "8px", fontWeight: "bold" }}
                >
                    Back to Dashboard
                </Link>
            </div>

            <div style={{ overflowX: "auto", backgroundColor: "white", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                    <thead>
                        <tr style={{ backgroundColor: "#4a7bb7", color: "white" }}>
                            <th style={{ padding: "15px", borderBottom: "2px solid #ddd" }}>quantity</th>
                            <th style={{ padding: "15px", borderBottom: "2px solid #ddd" }}>price</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orderItems.map((item, index) => (
                            <tr key={item._id || index} style={{ backgroundColor: index % 2 === 0 ? "#e7edf4" : "white" }}>
                                <td style={{ padding: "15px", borderBottom: "1px solid #ddd" }}>{item.quantity}</td>
                                <td style={{ padding: "15px", borderBottom: "1px solid #ddd", fontWeight: "bold" }}>{item.price}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
