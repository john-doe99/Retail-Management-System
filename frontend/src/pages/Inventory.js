import React, { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import "../styles/theme.css";

export default function Inventory() {
  const { user } = useContext(AuthContext);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = () => {
    API.get("/products")
      .then((res) => setProducts(res.data))
      .catch((err) => console.log("Error fetching products:", err));
  };

  const exportToCSV = () => {
    const headers = ["Product Name,In Stock,Date Added"];
    const rows = products.map(p => `"${p.name}",${p.stock},"${p.created_at ? new Date(p.created_at).toLocaleDateString() : "N/A"}"`);
    const csvContent = "data:text/csv;charset=utf-8," + headers.concat(rows).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "inventory_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="premium-page">
      <div className="page-header">
        <h1 className="page-title">Inventory Overview 🏬</h1>
        <div style={{ display: "flex", gap: "16px" }}>
          <button onClick={exportToCSV} className="btn-premium" style={{ backgroundColor: "#10b981", color: "white", border: "none" }}>
            📥 Export Report (CSV)
          </button>
          {user?.role !== "Staff" && (
            <Link to="/products" className="btn-premium" style={{ backgroundColor: "var(--primary)", color: "white" }}>
              Go to Manage Products
            </Link>
          )}
        </div>
      </div>

      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="premium-table-container">
          <table className="premium-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>In Stock</th>
                <th>Date Added</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{p.name}</div>
                  </td>
                  <td>
                    <span className="badge" style={{ 
                      backgroundColor: p.stock > 10 ? '#d1fae5' : '#fee2e2', 
                      color: p.stock > 10 ? '#065f46' : '#991b1b' 
                    }}>
                      {p.stock} Units
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>
                    {p.created_at ? new Date(p.created_at).toLocaleDateString() : "N/A"}
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan="3" style={{ textAlign: "center", padding: "20px" }}>No products found in inventory.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
