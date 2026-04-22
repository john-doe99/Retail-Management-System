import React, { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import "../styles/theme.css";

export default function Products() {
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

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      API.delete(`/products/${id}`)
        .then(() => {
          alert("Product deleted successfully!");
          fetchProducts();
        })
        .catch((err) => console.log("Error deleting product:", err));
    }
  };

  return (
    <div className="premium-page">
      <div className="page-header">
        <h1 className="page-title">Inventory Management 📦</h1>
        <div style={{ display: "flex", gap: "16px" }}>
          {user?.role !== "Staff" && (
            <Link to="/add-product" className="btn-premium" style={{ backgroundColor: "var(--success)", color: "white" }}>
              + Add Product
            </Link>
          )}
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
                <th>ID</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>In Stock</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-muted)' }}>#{p._id}</td>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{p.name}</div>
                  </td>
                  <td>
                    <span className="badge" style={{ backgroundColor: '#e2e8f0', color: '#475569' }}>
                      {p.category}
                    </span>
                  </td>
                  <td style={{ fontWeight: 800 }}>₹{p.price.toLocaleString()}</td>
                  <td>
                    {p.stock > 0 ? (
                      <span className="badge" style={{ 
                        backgroundColor: p.stock > 10 ? '#d1fae5' : '#fef08a', 
                        color: p.stock > 10 ? '#065f46' : '#854d0e' 
                      }}>
                        {p.stock} In Stock
                      </span>
                    ) : (
                      <span className="badge" style={{ 
                        backgroundColor: '#fee2e2', 
                        color: '#991b1b',
                        fontWeight: 'bold'
                      }}>
                        🚫 Out of Stock
                      </span>
                    )}
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    {p.created_at ? new Date(p.created_at).toLocaleDateString() : "N/A"}
                  </td>
                  <td>
                    {user?.role !== "Staff" ? (
                      <div style={{ display: 'flex', gap: '12px' }}>
                        <Link to={`/add-product?id=${p._id}`} style={{ color: "var(--primary)", textDecoration: "none", fontWeight: 700 }}>
                          Edit
                        </Link>
                        <button 
                          onClick={() => handleDelete(p._id)}
                          style={{ background: "none", border: "none", color: "var(--danger)", cursor: "pointer", fontWeight: 700, padding: 0 }}
                        >
                          Delete
                        </button>
                      </div>
                    ) : (
                      <span style={{ color: "var(--text-muted)", fontSize: "0.9rem", fontWeight: "600" }}>View Only</span>
                    )}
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