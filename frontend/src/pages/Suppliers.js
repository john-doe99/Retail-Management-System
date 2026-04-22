import React, { useEffect, useState } from "react";
import API from "../api/axios";
import "../styles/theme.css";

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({ name: "", contact: "", email: "", category: "" });

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = () => {
    API.get("/suppliers")
      .then((res) => setSuppliers(res.data))
      .catch((err) => console.log("Error fetching suppliers:", err));
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddSupplier = (e) => {
    e.preventDefault();
    API.post("/suppliers", formData)
      .then(() => {
        setFormData({ name: "", contact: "", email: "", category: "" });
        setShowAddForm(false);
        fetchSuppliers();
      })
      .catch((err) => console.log("Error adding supplier:", err));
  };

  const handleDelete = (id) => {
    if (window.confirm("Delete this supplier?")) {
      API.delete(`/suppliers/${id}`)
        .then(() => fetchSuppliers())
        .catch((err) => console.log("Error deleting supplier:", err));
    }
  };

  return (
    <div className="premium-page">
      <div className="page-header">
        <h1 className="page-title">Supplier Management 🤝</h1>
        <button className="btn-premium" style={{ backgroundColor: "var(--primary)", color: "white" }} onClick={() => setShowAddForm(!showAddForm)}>
          {showAddForm ? "Cancel" : "+ Add Supplier"}
        </button>
      </div>

      {showAddForm && (
        <div className="glass-card" style={{ marginBottom: "24px" }}>
          <h2>Add New Supplier</h2>
          <form onSubmit={handleAddSupplier} style={{ display: "grid", gap: "16px", marginTop: "16px" }}>
            <input type="text" name="name" placeholder="Supplier Name" value={formData.name} onChange={handleChange} required className="input-field" style={{ padding: "12px", borderRadius: "8px", border: "1px solid #ccc" }} />
            <input type="text" name="contact" placeholder="Contact Number" value={formData.contact} onChange={handleChange} required className="input-field" style={{ padding: "12px", borderRadius: "8px", border: "1px solid #ccc" }} />
            <input type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleChange} className="input-field" style={{ padding: "12px", borderRadius: "8px", border: "1px solid #ccc" }} />
            <input type="text" name="category" placeholder="Product Category Supplied" value={formData.category} onChange={handleChange} className="input-field" style={{ padding: "12px", borderRadius: "8px", border: "1px solid #ccc" }} />
            <button type="submit" className="btn-premium" style={{ backgroundColor: "#10b981", color: "white", padding: "12px", border: "none" }}>Save Supplier</button>
          </form>
        </div>
      )}

      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="premium-table-container">
          <table className="premium-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Supplier Name</th>
                <th>Contact</th>
                <th>Category</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map((s) => (
                <tr key={s._id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-muted)' }}>#{s._id}</td>
                  <td><div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{s.name}</div></td>
                  <td>
                    <div>{s.contact}</div>
                    <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{s.email}</div>
                  </td>
                  <td><span className="badge" style={{ backgroundColor: '#f1f5f9', color: '#475569' }}>{s.category || "General"}</span></td>
                  <td>
                    <button onClick={() => handleDelete(s._id)} style={{ padding: "6px 12px", backgroundColor: "#fee2e2", color: "#991b1b", border: "none", borderRadius: "6px", cursor: "pointer" }}>Delete</button>
                  </td>
                </tr>
              ))}
              {suppliers.length === 0 && (
                <tr><td colSpan="5" style={{ textAlign: "center", padding: "20px" }}>No suppliers found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
