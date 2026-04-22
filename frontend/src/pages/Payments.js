import React, { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import "../styles/theme.css";

export default function Payments() {
    const { user } = useContext(AuthContext);
    const [payments, setPayments] = useState([]);

    useEffect(() => {
        API.get("/payments")
            .then((res) => setPayments(res.data))
            .catch((err) => console.log("Error fetching payments:", err));
    }, []);

    const exportToCSV = () => {
        const headers = ["Transaction ID,Order Ref,Amount Paid,Payment Method,Payment Date,Status"];
        const rows = payments.map(p => `${p._id},ORDER-${p.order_id},${p.amount},${p.payment_method},"${p.payment_date ? new Date(p.payment_date).toLocaleString() : "N/A"}",Success`);
        const csvContent = "data:text/csv;charset=utf-8," + headers.concat(rows).join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "payments_report.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="premium-page">
            <div className="page-header">
                <h1 className="page-title">Financial Records 💳</h1>
                <div style={{ display: "flex", gap: "16px" }}>
                  <button onClick={exportToCSV} className="btn-premium" style={{ backgroundColor: "#10b981", color: "white", border: "none" }}>
                      📥 Export Report
                  </button>
                  {user?.role !== "User" && (
                      <Link to={user?.role === "Staff" ? "/staff-dashboard" : "/dashboard"} className="btn-premium" style={{ backgroundColor: "var(--primary)", color: "white" }}>
                          Dashboard
                      </Link>
                  )}
                </div>
            </div>

            <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="premium-table-container">
                    <table className="premium-table">
                        <thead>
                            <tr>
                                <th>Transaction ID</th>
                                <th>Order Ref</th>
                                <th>Amount Paid</th>
                                <th>Payment Method</th>
                                <th>Payment Date</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {payments.map((p) => (
                                <tr key={p._id}>
                                    <td style={{ fontWeight: 600, color: 'var(--text-muted)' }}>#{p._id}</td>
                                    <td>
                                        <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>ORDER-{p.order_id}</div>
                                    </td>
                                    <td style={{ fontWeight: 800, color: 'var(--success)' }}>
                                        ₹{p.amount?.toLocaleString()}
                                    </td>
                                    <td>
                                        <span className="badge" style={{ backgroundColor: '#f1f5f9', color: '#475569' }}>
                                            {p.payment_method}
                                        </span>
                                    </td>
                                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                        {p.payment_date ? new Date(p.payment_date).toLocaleString() : "N/A"}
                                    </td>
                                    <td>
                                        <span className="badge" style={{ backgroundColor: '#dcfce7', color: '#166534' }}>
                                            Success
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
