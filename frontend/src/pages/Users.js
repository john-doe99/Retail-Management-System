import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import "../styles/theme.css";

export default function Users() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = () => {
    API.get("/users")
      .then((res) => setUsers(res.data))
      .catch((err) => console.log("Error fetching users:", err));
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      API.delete(`/users/${id}`)
        .then(() => {
          alert("User removed successfully.");
          fetchUsers();
        })
        .catch((err) => console.log("Error deleting user:", err));
    }
  };

  return (
    <div className="premium-page">
      <div className="page-header">
        <h1 className="page-title">Staff Portal 👤</h1>
        <div style={{ display: "flex", gap: "16px" }}>
          <Link to="/add-user" className="btn-premium" style={{ backgroundColor: "var(--success)", color: "white" }}>
            + Register Staff
          </Link>
          <Link to="/dashboard" className="btn-premium" style={{ backgroundColor: "var(--primary)", color: "white" }}>
            Dashboard
          </Link>
        </div>
      </div>

      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="premium-table-container">
          <table className="premium-table">
            <thead>
              <tr>
                <th>User ID</th>
                <th>Staff Name</th>
                <th>Email Address</th>
                <th>Role</th>
                <th>Salary</th>
                <th>Joined On</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-muted)' }}>#{u._id}</td>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{u.name}</div>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{u.email}</td>
                  <td>
                    <span className="badge" style={{ 
                      backgroundColor: u.role === 'Admin' ? '#fef3c7' : '#e0f2fe', 
                      color: u.role === 'Admin' ? '#92400e' : '#075985' 
                    }}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-main)', fontWeight: 600 }}>
                    ${u.salary || 0}
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    {u.created_at ? new Date(u.created_at).toLocaleDateString() : "N/A"}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <Link to={`/add-user?id=${u._id}`} style={{ color: "var(--primary)", textDecoration: "none", fontWeight: 700 }}>
                        Edit
                      </Link>
                      <button 
                        onClick={() => handleDelete(u._id)}
                        style={{ background: "none", border: "none", color: "var(--danger)", cursor: "pointer", fontWeight: 700, padding: 0 }}
                      >
                        Delete
                      </button>
                    </div>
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
