import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../api/axios";

export default function AddUser() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "Staff",
        salary: 0
    });
    const [isEdit, setIsEdit] = useState(false);
    const [userId, setUserId] = useState(null);

    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const id = queryParams.get("id");
        if (id) {
            setIsEdit(true);
            setUserId(id);
            fetchUser(id);
        }
    }, [location]);

    const fetchUser = (id) => {
        API.get("/users")
            .then((res) => {
                const user = res.data.find(u => u._id.toString() === id.toString());
                if (user) {
                    setFormData({
                        name: user.name,
                        email: user.email,
                        password: "", // Don't pre-fill password
                        role: user.role,
                        salary: user.salary || 0
                    });
                }
            })
            .catch((err) => console.log("Error fetching user details:", err));
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (isEdit) {
            API.put(`/users/${userId}`, formData)
                .then(() => {
                    alert("User updated successfully!");
                    navigate("/users");
                })
                .catch((err) => {
                    console.log("Update Error:", err);
                    const msg = err.response?.data?.message || err.message || "Unknown error";
                    alert(`Failed to update user: ${msg}`);
                });
        } else {
            API.post("/users", formData)
                .then(() => {
                    alert("User added successfully!");
                    navigate("/users");
                })
                .catch((err) => {
                    console.log("Add Error:", err);
                    const msg = err.response?.data?.message || err.message || "Unknown error";
                    alert(`Failed to add user: ${msg}`);
                });
        }
    };

    return (
        <div style={{ padding: "40px", fontFamily: "sans-serif", backgroundColor: "#f4f7f6", minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div style={{ backgroundColor: "white", padding: "40px", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", width: "100%", maxWidth: "500px" }}>
                <h1 style={{ textAlign: "center", color: "#333", marginBottom: "30px" }}>{isEdit ? "Edit User" : "Add New User"}</h1>
                
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: "20px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold", color: "#555" }}>Full Name</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "1rem" }}
                            placeholder="Enter name"
                        />
                    </div>

                    <div style={{ marginBottom: "20px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold", color: "#555" }}>Email Address</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "1rem" }}
                            placeholder="Enter email"
                        />
                    </div>

                    <div style={{ marginBottom: "20px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold", color: "#555" }}>
                            Password {isEdit && "(Leave blank to keep current)"}
                        </label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required={!isEdit}
                            style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "1rem" }}
                            placeholder="Enter password"
                        />
                    </div>

                    <div style={{ marginBottom: "30px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold", color: "#555" }}>Role</label>
                        <select
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "1rem", backgroundColor: "white" }}
                        >
                            <option value="Staff">Staff</option>
                            <option value="Manager">Manager</option>
                            <option value="Admin">Admin</option>
                        </select>
                    </div>

                    <div style={{ marginBottom: "20px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold", color: "#555" }}>Salary</label>
                        <input
                            type="number"
                            name="salary"
                            value={formData.salary}
                            onChange={handleChange}
                            required
                            style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "1rem" }}
                            placeholder="Enter salary"
                        />
                    </div>

                    <div style={{ display: "flex", gap: "10px" }}>
                        <button
                            type="submit"
                            style={{ flex: 1, padding: "14px", backgroundColor: "#1890ff", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold", fontSize: "1rem" }}
                        >
                            {isEdit ? "Update User" : "Create User"}
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate("/users")}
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
