import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import API from "../api/axios";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import "../styles/Dashboard.css";

function Dashboard() {
  const { user, logout: handleLogout } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalProfit: 0,
    lowStockCount: 0,
    monthlySales: [],
    topProducts: []
  });

  useEffect(() => {
    if (!user) return;

    // Admin, Manager, and Staff can see stats
    if (user.role === "Admin" || user.role === "Manager" || user.role === "Staff") {
      API.get("/dashboard/stats")
        .then((res) => {
          setStats(prev => ({
            ...prev,
            ...res.data,
            monthlySales: res.data.monthlySales || [],
            topProducts: res.data.topProducts || []
          }));
        })
        .catch((err) => console.log("Error fetching stats:", err));
    }
  }, [user]);

  const monthlySalesData = stats.monthlySales || [];
  
  const formattedSalesData = monthlySalesData.map(m => ({
    name: getMonthName(m._id),
    Sales: m.total
  }));

  const formattedPieData = stats.topProducts ? stats.topProducts.map(p => ({
    name: p.details?.name || "Unknown",
    value: p.totalSold
  })) : [];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Retail Intelligence 📊</h1>
        <button className="back-btn" style={{backgroundColor: '#ef4444'}} onClick={handleLogout}>
          Logout
        </button>
      </div>

      {/* Alerts */}
      {(user?.role === "Admin" || user?.role === "Manager" || user?.role === "Staff") && stats.lowStockCount > 0 && (
        <div className="alert-banner" style={{ backgroundColor: "#fee2e2", color: "#991b1b", padding: "12px 20px", borderRadius: "8px", marginBottom: "20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>⚠️ <strong>Stock Alert:</strong> {stats.lowStockCount} products are running low on stock.</span>
          <a href="/inventory" style={{ color: "#991b1b", textDecoration: "underline", fontWeight: "bold" }}>Review Inventory</a>
        </div>
      )}

      {user?.role === "Staff" && (
        <div className="stats-grid">
          <div className="stat-card" style={{ color: "#3b82f6" }}>
            <h3 className="stat-label">Orders Today</h3>
            <p className="stat-value">{stats.totalOrdersToday || 0}</p>
          </div>
          <div className="stat-card" style={{ color: "#10b981" }}>
            <h3 className="stat-label">Sales Today</h3>
            <p className="stat-value">₹{stats.totalSalesToday ? stats.totalSalesToday.toLocaleString() : "0"}</p>
          </div>
          <div className="stat-card" style={{ color: "#f59e0b" }}>
            <h3 className="stat-label">Available Products</h3>
            <p className="stat-value">{stats.availableProductsCount || 0}</p>
          </div>
          <div className="stat-card" style={{ color: "#ec4899" }}>
            <h3 className="stat-label">Pending Orders</h3>
            <p className="stat-value">{stats.pendingOrdersCount || 0}</p>
          </div>
        </div>
      )}

      {/* Top Counters (Filtered by Role) */}
      {(user?.role === "Admin" || user?.role === "Manager") && (
        <div className="stats-grid">
          <div className="stat-card" style={{ color: "#3b82f6" }}>
            <h3 className="stat-label">Total Users</h3>
            <p className="stat-value">{stats.totalUsers}</p>
          </div>
          <div className="stat-card" style={{ color: "#10b981" }}>
            <h3 className="stat-label">Total Products</h3>
            <p className="stat-value">{stats.totalProducts}</p>
          </div>
          <div className="stat-card" style={{ color: "#f59e0b" }}>
            <h3 className="stat-label">Total Orders</h3>
            <p className="stat-value">{stats.totalOrders}</p>
          </div>
          <div className="stat-card" style={{ color: "#ec4899" }}>
            <h3 className="stat-label">Total Revenue</h3>
            <p className="stat-value">₹{stats.totalRevenue.toLocaleString()}</p>
          </div>
          <div className="stat-card" style={{ color: stats.totalProfit >= 0 ? "#10b981" : "#ef4444" }}>
            <h3 className="stat-label">{stats.totalProfit >= 0 ? "Net Profit" : "Loss"}</h3>
            <p className="stat-value">
              {stats.totalProfit < 0 ? "-" : ""}₹{stats.totalProfit ? Math.abs(stats.totalProfit).toLocaleString() : "0"}
            </p>
          </div>
          {(() => {
            const margin = stats.totalCost > 0 ? (stats.totalProfit / stats.totalCost) * 100 : 0;
            let mColor = "#eab308"; // yellow
            if (margin > 0) mColor = "#10b981"; // green
            else if (margin < 0) mColor = "#ef4444"; // red
            
            return (
              <div className="stat-card" style={{ color: mColor }}>
                <h3 className="stat-label">Profit Margin</h3>
                <p className="stat-value">{margin.toFixed(2)}%</p>
              </div>
            );
          })()}
        </div>
      )}

      {user?.role === "User" && (
        <div className="user-welcome-card">
          <h2>Welcome to the Retail Management System! 🛍️</h2>
          <p>Browse our catalog and place orders directly from your dashboard.</p>
        </div>
      )}

      {/* Reports Section */}
      <div className="reports-grid">
        {/* Monthly Sales Trend */}
        <div className="report-card">
          <h3 className="report-title">📈 Monthly Sales Trend</h3>
          <div style={{ width: "100%", height: 300 }}>
            {formattedSalesData.length > 0 ? (
              <ResponsiveContainer>
                <BarChart data={formattedSalesData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} cursor={{fill: 'transparent'}} />
                  <Bar dataKey="Sales" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p style={{color: '#94a3b8'}}>No sales data yet.</p>}
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="report-card">
          <h3 className="report-title">🏆 Top Selling Products</h3>
          <div style={{ width: "100%", height: 300 }}>
            {formattedPieData.length > 0 ? (
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={formattedPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                    {formattedPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value} Units`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : <p style={{color: '#94a3b8'}}>No product history yet.</p>}
          </div>
        </div>
      </div>

      {/* Navigation Shortcuts (Filtered by Role) */}
      <div className="action-buttons">
        {user?.role === "Admin" && (
          <>
            <a href="/products" className="back-btn" style={{backgroundColor: '#10b981'}}>Manage Inventory</a>
            <a href="/users" className="back-btn" style={{backgroundColor: '#8b5cf6'}}>Manage Users</a>
            <a href="/orders" className="back-btn" style={{backgroundColor: '#f59e0b'}}>System Orders</a>
            <a href="/profit-chart" className="back-btn" style={{backgroundColor: '#2563eb'}}>📊 Profit Chart</a>
          </>
        )}

        {user?.role === "Manager" && (
          <>
            <a href="/products" className="back-btn" style={{backgroundColor: '#10b981'}}>Manage Inventory</a>
            <a href="/users" className="back-btn" style={{backgroundColor: '#8b5cf6'}}>View Users</a>
            <a href="/orders" className="back-btn" style={{backgroundColor: '#f59e0b'}}>System Orders</a>
            <a href="/profit-chart" className="back-btn" style={{backgroundColor: '#2563eb'}}>📊 Profit Chart</a>
          </>
        )}

        {user?.role === "Staff" && (
          <>
            <a href="/billing" className="back-btn" style={{backgroundColor: '#3b82f6'}}>🧾 New Bill</a>
            <a href="/orders" className="back-btn" style={{backgroundColor: '#f59e0b'}}>Process Orders</a>
            <a href="/inventory" className="back-btn" style={{backgroundColor: '#10b981'}}>Check Stock</a>
          </>
        )}

        {user?.role === "User" && (
          <>
            <a href="/products" className="back-btn" style={{backgroundColor: '#10b981'}}>View Products</a>
            <a href="/orders" className="back-btn" style={{backgroundColor: '#f59e0b'}}>View My Orders</a>
            <a href="/billing" className="back-btn" style={{backgroundColor: '#3b82f6'}}>Make Payment</a>
          </>
        )}
      </div>

      {/* Daily Sales Summary (Shift Closing Report) */}
      {(user?.role === "Staff" || user?.role === "Manager" || user?.role === "Admin") && (
        <div className="reports-grid" style={{ marginTop: "24px" }}>
          <div className="report-card" style={{ borderLeft: "4px solid #3b82f6" }}>
            <h3 className="report-title">📅 Daily Sales Summary</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: "12px" }}>
              Shift Closing Report — {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div style={{ padding: "12px", backgroundColor: "rgba(59,130,246,0.1)", borderRadius: "8px" }}>
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>This Month's Sales</div>
                <div style={{ fontSize: "1.5rem", fontWeight: "800", color: "#3b82f6" }}>
                  ₹{(() => {
                    const thisMonth = new Date().getMonth() + 1;
                    const found = stats.monthlySales.find(m => m._id === thisMonth);
                    return found ? found.total.toLocaleString() : "0";
                  })()}
                </div>
              </div>
              <div style={{ padding: "12px", backgroundColor: "rgba(16,185,129,0.1)", borderRadius: "8px" }}>
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                  {(() => {
                    const thisMonth = new Date().getMonth() + 1;
                    const found = stats.monthlySales.find(m => m._id === thisMonth);
                    return (found && found.totalProfit < 0) ? "This Month's Loss" : "This Month's Profit";
                  })()}
                </div>
                <div style={{ fontSize: "1.5rem", fontWeight: "800", color: (() => {
                    const thisMonth = new Date().getMonth() + 1;
                    const found = stats.monthlySales.find(m => m._id === thisMonth);
                    return (found && found.totalProfit < 0) ? "#ef4444" : "#10b981";
                })() }}>
                  {(() => {
                    const thisMonth = new Date().getMonth() + 1;
                    const found = stats.monthlySales.find(m => m._id === thisMonth);
                    const profit = found ? (found.totalProfit || 0) : 0;
                    return profit < 0 
                      ? `-₹${Math.abs(profit).toLocaleString()}`
                      : `₹${profit.toLocaleString()}`;
                  })()}
                </div>
              </div>
              <div style={{ padding: "12px", backgroundColor: "rgba(16,185,129,0.1)", borderRadius: "8px" }}>
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Total Orders</div>
                <div style={{ fontSize: "1.5rem", fontWeight: "800", color: "#10b981" }}>{stats.totalOrders}</div>
              </div>
              <div style={{ padding: "12px", backgroundColor: "rgba(245,158,11,0.1)", borderRadius: "8px" }}>
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Products in System</div>
                <div style={{ fontSize: "1.5rem", fontWeight: "800", color: "#f59e0b" }}>{stats.totalProducts}</div>
              </div>
              <div style={{ padding: "12px", backgroundColor: "rgba(139,92,246,0.1)", borderRadius: "8px" }}>
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Low Stock Items ⚠️</div>
                <div style={{ fontSize: "1.5rem", fontWeight: "800", color: "#8b5cf6" }}>{stats.lowStockCount || 0}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function getMonthName(monthNumber) {
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];
  return months[monthNumber - 1] || "Unknown";
}

export default Dashboard;