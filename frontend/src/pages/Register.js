import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import API from "../api/axios";

import "../styles/Login.css"; // Reuse existing login styles for consistency

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await API.post("/auth/register", {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password: password.trim(),
        role: "User" // Default role for public registration
      });

      const { user, token } = res.data;
      login(user, token);

      // Redirect directly to User Products
      navigate("/user-products");
    } catch (err) {
      if (err.response) {
        alert(err.response.data.message || "Registration Failed");
      } else {
        alert("An error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="bg-blob-1"></div>
      <div className="bg-blob-2"></div>

      <div className="login-box">
        <div className="login-logo">📝</div>
        <h2>Create Account</h2>
        <p style={{ color: "rgba(255,255,255,0.5)", marginBottom: "30px", fontSize: "0.9rem" }}>
          Join the Retail Management System
        </p>

        <form onSubmit={handleRegister}>
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="tel"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" id="login-button" disabled={loading}>
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <p style={{ color: "rgba(255,255,255,0.7)", marginTop: "20px", fontSize: "0.9rem" }}>
          Already have an account?{" "}
          <Link to="/" style={{ color: "#3b82f6", fontWeight: "bold", textDecoration: "none" }}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
