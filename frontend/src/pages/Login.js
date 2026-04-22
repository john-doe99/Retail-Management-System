import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import API from "../api/axios";
import "../styles/Login.css";

function Login() {
  const [email, setEmail]           = useState("");
  const [password, setPassword]     = useState("");
  const [showPass, setShowPass]     = useState(false);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState("");

  const { login }  = useContext(AuthContext);
  const navigate   = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await API.post("/auth/login", {
        email: email.trim(),
        password: password.trim()
      });

      const { user, token } = res.data;
      login(user, token);

      if      (user.role === "Admin")   navigate("/dashboard");
      else if (user.role === "Staff")   navigate("/staff-dashboard");
      else if (user.role === "User")    navigate("/user-products");
      else                              navigate("/dashboard");

    } catch (err) {
      if (err.response) {
        setError(err.response.data.message || "Invalid email or password. Please try again.");
      } else if (err.request) {
        setError("Network Error: Cannot connect to the server. Please ensure the backend is running.");
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      {/* ── LEFT: Branding Panel ── */}
      <div className="login-brand-panel">
        <div className="brand-logo-wrap">🛒</div>
        <div className="brand-name">Retail<span>IQ</span></div>
        <p className="brand-tagline">
          Your all-in-one intelligent retail management platform
        </p>

        <ul className="brand-features">
          <li>
            <span className="feat-icon">📦</span>
            Smart Inventory Tracking
          </li>
          <li>
            <span className="feat-icon">🧾</span>
            Instant Billing & Invoices
          </li>
          <li>
            <span className="feat-icon">📊</span>
            Real-time Profit Analytics
          </li>
          <li>
            <span className="feat-icon">👥</span>
            Multi-role Access Control
          </li>
        </ul>
      </div>

      {/* ── RIGHT: Form Panel ── */}
      <div className="login-form-panel">

        <div className="form-header">
          <h2>Sign in to your account</h2>
          <p>Welcome back! Enter your credentials below.</p>
        </div>

        <form className="login-form" onSubmit={handleLogin} noValidate>

          {/* Inline Error Box */}
          {error && (
            <div className="login-error-box" role="alert">
              <span className="err-icon">⚠️</span>
              <p>{error}</p>
            </div>
          )}

          {/* Email */}
          <div className="form-group">
            <label htmlFor="login-email">Email Address</label>
            <div className="input-wrapper">
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(""); }}
                required
                className={error ? "has-error" : ""}
              />
            </div>
          </div>

          {/* Password */}
          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <div className="input-wrapper">
              <input
                id="login-password"
                type={showPass ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                required
                className={error ? "has-error" : ""}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPass(!showPass)}
                tabIndex={-1}
                aria-label="Toggle password visibility"
              >
                {showPass ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            id="login-button"
            className="login-submit-btn"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="btn-spinner"></span>
                Signing in…
              </>
            ) : (
              "Sign In →"
            )}
          </button>

          <div className="login-divider">or</div>

          <div className="login-register-row">
            Don't have an account?{" "}
            <Link to="/register">Create one now</Link>
          </div>
        </form>

        <p className="login-footer-note">© {new Date().getFullYear()} RetailIQ. All rights reserved.</p>
      </div>
    </div>
  );
}

export default Login;