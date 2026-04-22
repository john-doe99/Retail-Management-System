import React, { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import "../styles/theme.css";

export default function Orders() {
    const [orders, setOrders] = useState([]);
    const [filterStatus, setFilterStatus] = useState("All");
    const [searchDate, setSearchDate] = useState("");
    const [searchItem, setSearchItem] = useState("");
    const { user } = useContext(AuthContext);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = () => {
        API.get("/orders")
            .then((res) => setOrders(res.data))
            .catch((err) => console.log("Error fetching orders:", err));
    };

    const handleSearch = () => {
        if ((searchDate || searchItem) && (user?.role === "Admin" || user?.role === "Manager" || user?.role === "Staff")) {
            API.get(`/orders/search?date=${searchDate}&itemName=${searchItem}`)
                .then((res) => setOrders(res.data))
                .catch((err) => console.log("Error searching orders:", err));
        } else {
            fetchOrders();
        }
    };

    const handleCancel = (orderId) => {
        if (!window.confirm(`Are you sure you want to cancel Order #${orderId}?`)) return;
        API.put(`/orders/${orderId}/cancel`)
            .then(() => {
                if (searchDate || searchItem) {
                    handleSearch();
                } else {
                    fetchOrders();
                }
            })
            .catch((err) => alert(err.response?.data?.message || "Error cancelling order"));
    };

    const handleRefund = (orderId) => {
        if (!window.confirm(`Process refund for Order #${orderId}?`)) return;
        API.put(`/orders/${orderId}/status`, { status: "Refunded" })
            .then(() => fetchOrders())
            .catch((err) => console.log("Error processing refund:", err));
    };

    const handleComplete = (orderId) => {
        if (!window.confirm(`Mark Order #${orderId} as Completed?`)) return;
        API.put(`/orders/${orderId}/status`, { status: "Completed" })
            .then(() => fetchOrders())
            .catch((err) => console.log("Error updating order:", err));
    };

    const statusColors = {
        Pending:    { bg: '#fef9c3', color: '#854d0e' },
        Processing: { bg: '#dbeafe', color: '#1e40af' },
        Dispatched: { bg: '#f0fdf4', color: '#166534' },
        Delivered:  { bg: '#dcfce7', color: '#14532d' },
        Completed:  { bg: '#dcfce7', color: '#166534' },
        Refunded:   { bg: '#fee2e2', color: '#991b1b' },
        Cancelled:  { bg: '#fef2f2', color: '#991b1b' },
    };

    const tabs = ["All", "Pending", "Processing", "Dispatched", "Delivered", "Completed", "Refunded", "Cancelled"];

    const filteredOrders = filterStatus === "All"
        ? orders
        : orders.filter(o => (o.status || "Completed") === filterStatus);

    const exportOrdersCSV = () => {
        const headers = ["Order ID,Customer,Total,Status,Date"];
        const rows = orders.map(o =>
            `${o._id},"${o.customer_name}",${o.total_amount},${o.status || "Completed"},"${o.order_date ? new Date(o.order_date).toLocaleString() : "N/A"}"`
        );
        const csv = "data:text/csv;charset=utf-8," + headers.concat(rows).join("\n");
        const link = document.createElement("a");
        link.setAttribute("href", encodeURI(csv));
        link.setAttribute("download", "orders_report.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="premium-page">
            <div className="page-header">
                <h1 className="page-title">Order History 📄</h1>
                <div style={{ display: "flex", gap: "12px" }}>
                    <button onClick={exportOrdersCSV} className="btn-premium" style={{ backgroundColor: "#10b981", color: "white", border: "none" }}>
                        📥 Export CSV
                    </button>
                    {(user?.role === "Staff" || user?.role === "Admin" || user?.role === "Manager") && (
                        <Link to="/billing" className="btn-premium" style={{ backgroundColor: "var(--primary)", color: "white" }}>
                            + New Order
                        </Link>
                    )}
                    {user?.role !== "User" && (
                        <Link to={user?.role === "Staff" ? "/staff-dashboard" : "/dashboard"} className="btn-premium" style={{ backgroundColor: "#475569", color: "white" }}>
                            Dashboard
                        </Link>
                    )}
                </div>
            </div>

            {/* Filter Tabs */}
            <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
                {tabs.map(tab => (
                    <button
                        key={tab}
                        onClick={() => setFilterStatus(tab)}
                        style={{
                            padding: "8px 20px",
                            borderRadius: "20px",
                            border: "none",
                            cursor: "pointer",
                            fontWeight: "700",
                            backgroundColor: filterStatus === tab ? "var(--primary)" : "#f1f5f9",
                            color: filterStatus === tab ? "white" : "#475569",
                            transition: "all 0.2s"
                        }}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Search Section for Admin/Manager/Staff */}
            {(user?.role === "Admin" || user?.role === "Manager" || user?.role === "Staff") && (
                <div style={{ display: "flex", gap: "10px", marginBottom: "20px", alignItems: "center", flexWrap: "wrap", backgroundColor: "white", padding: "12px", borderRadius: "12px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
                    <div style={{ fontWeight: "600", color: "#475569", marginRight: "10px" }}>🔍 Advanced Search:</div>
                    <input 
                        type="date" 
                        value={searchDate}
                        onChange={(e) => setSearchDate(e.target.value)}
                        style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", outline: "none" }}
                    />
                    <input 
                        type="text" 
                        placeholder="Search by specific item name..."
                        value={searchItem}
                        onChange={(e) => setSearchItem(e.target.value)}
                        style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", minWidth: "250px", outline: "none" }}
                    />
                    <button 
                        onClick={handleSearch}
                        style={{ padding: "8px 20px", borderRadius: "8px", border: "none", backgroundColor: "var(--primary)", color: "white", fontWeight: "bold", cursor: "pointer", boxShadow: "0 2px 5px rgba(0,0,0,0.1)" }}
                    >
                        Find Orders
                    </button>
                    <button 
                        onClick={() => { setSearchDate(""); setSearchItem(""); fetchOrders(); }}
                        style={{ padding: "8px 20px", borderRadius: "8px", border: "1px solid #cbd5e1", backgroundColor: "#f8fafc", color: "#475569", fontWeight: "bold", cursor: "pointer" }}
                    >
                        Clear Search
                    </button>
                </div>
            )}

            <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="premium-table-container">
                    <table className="premium-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer Name</th>
                                <th>Total Amount</th>
                                <th>Timestamp</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.map((o) => {
                                const status = o.status || "Completed";
                                const style = statusColors[status] || statusColors["Completed"];
                                return (
                                    <tr key={o._id}>
                                        <td style={{ fontWeight: 600, color: 'var(--text-muted)' }}>#{o._id}</td>
                                        <td>
                                            <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{o.customer_name || "Guest"}</div>
                                            {o.matchedItems && o.matchedItems.length > 0 && (
                                                <div style={{ fontSize: "0.8rem", color: "var(--primary)", marginTop: "4px", backgroundColor: "#f0fdf4", padding: "4px 8px", borderRadius: "4px", display: "inline-block" }}>
                                                    <strong>Searched Items:</strong> {o.matchedItems.map(m => `${m.productName} (Qty: ${m.quantity})`).join(", ")}
                                                </div>
                                            )}
                                        </td>
                                        <td style={{ fontWeight: 800, color: 'var(--success)' }}>
                                            ₹{o.total_amount?.toLocaleString()}
                                        </td>
                                        <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                            {o.order_date ? new Date(o.order_date).toLocaleString() : "N/A"}
                                        </td>
                                        <td>
                                            <span className="badge" style={{ backgroundColor: style.bg, color: style.color }}>
                                                {status}
                                            </span>
                                        </td>
                                        <td style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                            <Link
                                                to={`/order-details/${o._id}`}
                                                style={{ color: "var(--primary)", textDecoration: "none", fontWeight: 700 }}
                                            >
                                                View
                                            </Link>
                                            {(status === "Pending" || status === "Processing") && (user?.role === "Staff" || user?.role === "Admin" || user?.role === "Manager") && (
                                                <button
                                                    onClick={() => handleComplete(o._id)}
                                                    style={{ padding: "4px 10px", backgroundColor: "#dcfce7", color: "#166534", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "700", fontSize: "0.8rem" }}
                                                >
                                                    Complete
                                                </button>
                                            )}
                                            {status !== "Refunded" && status !== "Cancelled" && (user?.role === "Staff" || user?.role === "Admin" || user?.role === "Manager") && (
                                                <button
                                                    onClick={() => handleRefund(o._id)}
                                                    style={{ padding: "4px 10px", backgroundColor: "#fee2e2", color: "#991b1b", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "700", fontSize: "0.8rem" }}
                                                >
                                                    Refund
                                                </button>
                                            )}
                                            {status !== "Refunded" && status !== "Cancelled" && status !== "Completed" && status !== "Delivered" && (
                                                <button
                                                    onClick={() => handleCancel(o._id)}
                                                    style={{ padding: "4px 10px", backgroundColor: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca", borderRadius: "6px", cursor: "pointer", fontWeight: "700", fontSize: "0.8rem" }}
                                                >
                                                    Cancel
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                            {filteredOrders.length === 0 && (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: "center", padding: "30px", color: "var(--text-muted)" }}>
                                        No orders found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
