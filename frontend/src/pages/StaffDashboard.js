import React, { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import API from "../api/axios";
import "../styles/StaffDashboard.css";

export default function StaffDashboard() {
  const { user, logout } = useContext(AuthContext);

  const [stats, setStats] = useState({
    totalOrdersToday:     0,
    totalSalesToday:      0,
    availableProductsCount: 0,
    pendingOrdersCount:   0,
    lowStockCount:        0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [products, setProducts]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [currentTime, setCurrentTime]   = useState(new Date());

  /* Live clock */
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!user) return;
    fetchAllData();
  }, [user]);

  const fetchAllData = async () => {
    try {
      const [statsRes, ordersRes, productsRes] = await Promise.all([
        API.get("/dashboard/stats"),
        API.get("/orders"),
        API.get("/products"),
      ]);
      setStats(statsRes.data);
      /* Last 5 orders, newest first */
      const allOrders = ordersRes.data || [];
      setRecentOrders([...allOrders].reverse().slice(0, 5));
      setProducts(productsRes.data || []);
    } catch (err) {
      console.error("Error fetching staff dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkComplete = async (orderId) => {
    if (!window.confirm(`Mark Order #${orderId} as Completed?`)) return;
    try {
      await API.put(`/orders/${orderId}/status`, { status: "Completed" });
      fetchAllData();
    } catch (err) {
      console.error("Error updating order:", err);
      alert("Failed to update order status.");
    }
  };

  const statusColors = {
    Pending:    { bg: "#fef9c3", color: "#854d0e" },
    Processing: { bg: "#dbeafe", color: "#1e40af" },
    Dispatched: { bg: "#f0fdf4", color: "#166534" },
    Completed:  { bg: "#dcfce7", color: "#166534" },
    Refunded:   { bg: "#fee2e2", color: "#991b1b" },
  };

  const outOfStockProducts = products.filter((p) => p.stock === 0);
  const lowStockProducts   = products.filter((p) => p.stock > 0 && p.stock < 10);

  /* ── Loading State ── */
  if (loading) {
    return (
      <div className="staff-loading">
        <div className="staff-spinner"></div>
        <p>Loading your dashboard…</p>
      </div>
    );
  }

  /* ── Main Render ── */
  return (
    <div className="staff-dashboard">

      {/* ── Header / Welcome Banner ── */}
      <div className="staff-header">
        <div className="staff-greeting">
          <div className="staff-greeting-text">
            <h1>
              👋 Welcome back,{" "}
              <span>{user?.name?.split(" ")[0] || "Staff"}</span>!
            </h1>
            <p>
              {currentTime.toLocaleDateString("en-IN", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}{" "}
              &mdash;{" "}
              {currentTime.toLocaleTimeString("en-IN")}
            </p>
          </div>

          <div className="staff-profile-pill">
            <div className="staff-avatar">{user?.name?.[0] || "S"}</div>
            <div>
              <div className="staff-name">{user?.name}</div>
              <div className="staff-role-badge">🏷️ {user?.role}</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Low Stock Alert Banner ── */}
      {stats.lowStockCount > 0 && (
        <div className="staff-alert">
          <span>
            ⚠️ <strong>Stock Alert:</strong> {stats.lowStockCount} product(s)
            are running low on stock.
          </span>
          <Link to="/inventory">Review Stock →</Link>
        </div>
      )}

      {/* ── 1. Summary Cards ── */}
      <div className="staff-cards-grid">
        <div className="staff-stat-card blue">
          <div className="card-icon">📋</div>
          <div className="card-body">
            <div className="card-label">Orders Today</div>
            <div className="card-value">{stats.totalOrdersToday || 0}</div>
          </div>
          <div className="card-glow blue-glow"></div>
        </div>

        <div className="staff-stat-card green">
          <div className="card-icon">💰</div>
          <div className="card-body">
            <div className="card-label">Sales Today</div>
            <div className="card-value">
              ₹{(stats.totalSalesToday || 0).toLocaleString()}
            </div>
          </div>
          <div className="card-glow green-glow"></div>
        </div>

        <div className="staff-stat-card amber">
          <div className="card-icon">📦</div>
          <div className="card-body">
            <div className="card-label">Available Products</div>
            <div className="card-value">
              {stats.availableProductsCount || 0}
            </div>
          </div>
          <div className="card-glow amber-glow"></div>
        </div>

        <div className="staff-stat-card pink">
          <div className="card-icon">⏳</div>
          <div className="card-body">
            <div className="card-label">Pending Orders</div>
            <div className="card-value">{stats.pendingOrdersCount || 0}</div>
          </div>
          <div className="card-glow pink-glow"></div>
        </div>
      </div>

      {/* ── 3. Quick Actions ── */}
      <div className="staff-section">
        <h2 className="staff-section-title">⚡ Quick Actions</h2>
        <div className="staff-actions-grid">
          <Link to="/billing" className="staff-action-card billing">
            <div className="action-icon">🧾</div>
            <div className="action-label">New Bill</div>
            <div className="action-desc">Create order &amp; generate receipt</div>
          </Link>

          <Link to="/orders" className="staff-action-card orders">
            <div className="action-icon">📋</div>
            <div className="action-label">Order History</div>
            <div className="action-desc">View &amp; update order statuses</div>
          </Link>

          <Link to="/payments" className="staff-action-card payments">
            <div className="action-icon">💳</div>
            <div className="action-label">Payments</div>
            <div className="action-desc">View all payment records</div>
          </Link>

          <Link to="/inventory" className="staff-action-card stock">
            <div className="action-icon">🏬</div>
            <div className="action-label">Check Stock</div>
            <div className="action-desc">View-only inventory overview</div>
          </Link>
        </div>
      </div>

      {/* ── Bottom 2-column: Recent Orders + Stock Status ── */}
      <div className="staff-bottom-grid">

        {/* ── 5. Recent Orders ── */}
        <div className="staff-panel">
          <div className="panel-header">
            <h2>📄 Recent Orders</h2>
            <Link to="/orders" className="panel-link">View All →</Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="empty-state">No orders placed yet.</div>
          ) : (
            <div className="recent-orders-list">
              {recentOrders.map((order) => {
                const status = order.status || "Completed";
                const style  = statusColors[status] || statusColors["Completed"];
                return (
                  <div key={order._id} className="recent-order-item">
                    <div className="order-info">
                      <div className="order-id">#{order._id}</div>
                      <div className="order-customer">
                        {order.customer_name || "Guest"}
                      </div>
                      <div className="order-time">
                        {order.order_date
                          ? new Date(order.order_date).toLocaleTimeString(
                              "en-IN",
                              { hour: "2-digit", minute: "2-digit" }
                            )
                          : "N/A"}
                      </div>
                    </div>

                    <div className="order-right">
                      <div className="order-amount">
                        ₹{order.total_amount?.toLocaleString()}
                      </div>
                      <span
                        className="order-status-badge"
                        style={{
                          backgroundColor: style.bg,
                          color: style.color,
                        }}
                      >
                        {status}
                      </span>
                      {(status === "Pending" || status === "Processing") && (
                        <button
                          className="complete-btn"
                          onClick={() => handleMarkComplete(order._id)}
                        >
                          ✓ Complete
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── 6. Product Stock Panel ── */}
        <div className="staff-panel">
          <div className="panel-header">
            <h2>📦 Stock Status</h2>
            <Link to="/products" className="panel-link">View All →</Link>
          </div>

          {outOfStockProducts.length === 0 && lowStockProducts.length === 0 ? (
            <div className="empty-state" style={{ color: "#10b981" }}>
              ✅ All products are well stocked!
            </div>
          ) : (
            <div className="stock-list">
              {outOfStockProducts.slice(0, 5).map((p) => (
                <div key={p._id} className="stock-item out-of-stock">
                  <div className="stock-name">{p.name}</div>
                  <span className="stock-badge oos">🚫 Out of Stock</span>
                </div>
              ))}
              {lowStockProducts.slice(0, 4).map((p) => (
                <div key={p._id} className="stock-item low-stock">
                  <div className="stock-name">{p.name}</div>
                  <span className="stock-badge low">⚠️ {p.stock} Left</span>
                </div>
              ))}
              {(outOfStockProducts.length > 5 || lowStockProducts.length > 4) && (
                <div style={{ textAlign: "center", marginTop: "12px" }}>
                  <Link to="/inventory" className="panel-link">
                    View all stock issues →
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── 7. Staff Profile + Logout Footer ── */}
      <div className="staff-footer-card">
        <div className="staff-footer-info">
          <div className="footer-avatar">{user?.name?.[0] || "S"}</div>
          <div>
            <div className="footer-name">{user?.name}</div>
            <div className="footer-role">
              Role: {user?.role} &nbsp;·&nbsp; RetailIQ System
            </div>
          </div>
        </div>
        <button className="staff-logout-btn" onClick={logout}>
          🚪 Logout
        </button>
      </div>
    </div>
  );
}
