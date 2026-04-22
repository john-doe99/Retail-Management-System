import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
  LineChart, Line, CartesianGrid
} from "recharts";
import "../styles/ProfitChart.css";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function ProfitChart() {
  const navigate = useNavigate();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  useEffect(() => {
    API.get("/dashboard/profit")
      .then(res => { setData(res.data); setLoading(false); })
      .catch(() => { setError("Failed to load profit data."); setLoading(false); });
  }, []);

  if (loading) return (
    <div className="profit-container">
      <div className="profit-loading">
        <div className="spin"></div> Loading Profit Analytics…
      </div>
    </div>
  );

  if (error) return (
    <div className="profit-container">
      <div className="profit-loading" style={{color:"#f87171"}}>{error}</div>
    </div>
  );

  const { summary, productProfit, monthlyProfit } = data;
  const isNetPositive = summary.netProfit >= 0;

  // Sorting for rankings
  const sortedProducts = [...productProfit].sort((a, b) => b.netProfit - a.netProfit);
  const mostProfitable = sortedProducts.length > 0 ? sortedProducts[0] : null;
  const leastProfitable = sortedProducts.length > 0 ? sortedProducts[sortedProducts.length - 1] : null;

  // Bar chart: per product cost vs revenue
  const barData = productProfit.map(p => ({
    name: p.productName.length > 14 ? p.productName.slice(0, 12) + "…" : p.productName,
    "Cost Price": parseFloat(p.costPrice.toFixed(2)),
    "Sell Price": parseFloat(p.sellPrice.toFixed(2)),
  }));

  // Line chart: monthly
  const lineData = monthlyProfit.map(m => ({
    name: MONTHS[m.month - 1],
    Revenue: m.revenue,
    Cost: m.cost,
    Profit: m.profit,
  }));

  const statusIcon  = { profit: "🟢", loss: "🔴", "break-even": "🟡" };

  return (
    <div className="profit-container">

      {/* Header */}
      <div className="profit-header">
        <div>
          <h1>📊 Profit Analytics</h1>
          <p className="header-sub">Compare cost vs selling price per product to understand store performance</p>
        </div>
        <button className="back-to-dash" onClick={() => navigate("/dashboard")}>
          ← Back to Dashboard
        </button>
      </div>

      {/* Summary Cards */}
      <div className="profit-summary-grid">
        <div className="profit-card revenue">
          <div className="card-icon">💰</div>
          <div className="card-label">Total Revenue</div>
          <div className="card-value">₹{summary.totalRevenue.toLocaleString("en-IN")}</div>
        </div>
        <div className="profit-card cost">
          <div className="card-icon">🏷️</div>
          <div className="card-label">Total Cost</div>
          <div className="card-value">₹{summary.totalCost.toLocaleString("en-IN")}</div>
        </div>
        <div className={`profit-card ${isNetPositive ? "net-profit" : "net-loss"}`}>
          <div className="card-icon">{isNetPositive ? "📈" : "📉"}</div>
          <div className="card-label">Net {isNetPositive ? "Profit" : "Loss"}</div>
          <div className="card-value">
            {isNetPositive ? "+" : ""}₹{Math.abs(summary.netProfit).toLocaleString("en-IN")}
          </div>
        </div>
        <div className="profit-card margin">
          <div className="card-icon">%</div>
          <div className="card-label">Profit Margin</div>
          <div className="card-value" style={{ color: parseFloat(summary.profitMargin) > 0 ? "#10b981" : parseFloat(summary.profitMargin) < 0 ? "#ef4444" : "#eab308" }}>
            {summary.profitMargin}%
          </div>
        </div>
      </div>

      {/* Product Performance Highlights */}
      {sortedProducts.length > 0 && (
        <div className="profit-summary-grid" style={{ marginTop: '20px', gridTemplateColumns: '1fr 1fr' }}>
          <div className="profit-card net-profit" style={{ border: '2px solid rgba(16, 185, 129, 0.4)' }}>
            <div className="card-icon">👑</div>
            <div className="card-label">Most Profitable Product</div>
            <div className="card-value" style={{ fontSize: '1.4em', color: '#10b981' }}>
              {mostProfitable.productName} <br/> 
              <span style={{fontSize: '0.6em', color: '#94a3b8'}}>Profit: ₹{Math.abs(mostProfitable.netProfit).toLocaleString("en-IN")}</span>
            </div>
          </div>
          <div className="profit-card net-loss" style={{ border: '2px solid rgba(239, 68, 68, 0.4)' }}>
            <div className="card-icon">⚠️</div>
            <div className="card-label">Least Profitable Product</div>
            <div className="card-value" style={{ fontSize: '1.4em', color: '#ef4444' }}>
              {leastProfitable.productName} <br/>
              <span style={{fontSize: '0.6em', color: '#94a3b8'}}>Profit: {leastProfitable.netProfit >= 0 ? "+" : "-"}₹{Math.abs(leastProfitable.netProfit).toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="profit-charts-grid">

        {/* Bar Chart — Cost vs Sell Price per product */}
        <div className="profit-chart-card">
          <h3>🏷️ Cost Price vs Selling Price (per product)</h3>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={barData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} tickFormatter={v => `₹${v}`} />
                <Tooltip
                  contentStyle={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, color: "#f1f5f9" }}
                  formatter={(v) => `₹${v.toLocaleString("en-IN")}`}
                  cursor={{ fill: "rgba(255,255,255,0.03)" }}
                />
                <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
                <Bar dataKey="Cost Price" fill="#f59e0b" radius={[4,4,0,0]} />
                <Bar dataKey="Sell Price" fill="#3b82f6" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="profit-empty">
              <span className="empty-icon">📦</span>
              No product sales data yet.
            </div>
          )}
        </div>

        {/* Line Chart — Monthly Profit Trend */}
        <div className="profit-chart-card">
          <h3>📈 Monthly Profit Trend</h3>
          {lineData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={lineData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} tickFormatter={v => `₹${v}`} />
                <Tooltip
                  contentStyle={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, color: "#f1f5f9" }}
                  formatter={(v) => `₹${v.toLocaleString("en-IN")}`}
                />
                <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
                <Line type="monotone" dataKey="Revenue" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="Cost"    stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="Profit"  stroke="#10b981" strokeWidth={2.5} dot={{ r: 4 }} strokeDasharray="5 3" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="profit-empty">
              <span className="empty-icon">📅</span>
              No monthly data yet.
            </div>
          )}
        </div>
      </div>

      {/* Product-wise Breakdown Table */}
      <div className="profit-table-card">
        <h3>📋 Product-wise Profit / Loss Breakdown</h3>
        {productProfit.length > 0 ? (
          <table className="profit-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Product</th>
                <th>Category</th>
                <th>Cost Price</th>
                <th>Sell Price</th>
                <th>Qty Sold</th>
                <th>Total Cost</th>
                <th>Total Revenue</th>
                <th>Net Profit / Loss</th>
                <th>Margin</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {sortedProducts.map((p, index) => (
                <tr key={p.productId}>
                  <td><strong style={{color: index === 0 ? "#f59e0b" : "#94a3b8"}}>#{index + 1}</strong></td>
                  <td className="product-name">{p.productName}</td>
                  <td>{p.category}</td>
                  <td>₹{p.costPrice.toLocaleString("en-IN")}</td>
                  <td>₹{p.sellPrice.toLocaleString("en-IN")}</td>
                  <td>{p.qtySold}</td>
                  <td>₹{p.totalCost.toLocaleString("en-IN")}</td>
                  <td>₹{p.totalRevenue.toLocaleString("en-IN")}</td>
                  <td className={
                    p.status === "profit"     ? "profit-positive" :
                    p.status === "loss"       ? "profit-negative" :
                                                "profit-zero"
                  }>
                    {p.netProfit >= 0 ? "+" : ""}₹{Math.abs(p.netProfit).toLocaleString("en-IN")}
                  </td>
                  <td style={{
                    color: p.margin !== null 
                      ? (parseFloat(p.margin) > 0 ? "#10b981" : parseFloat(p.margin) < 0 ? "#ef4444" : "#eab308") 
                      : "inherit",
                    fontWeight: "bold"
                  }}>
                    {p.margin !== null ? `${p.margin}%` : "–"}
                  </td>
                  <td>
                    <span className={`status-badge ${p.status}`}>
                      {statusIcon[p.status]} {p.status.charAt(0).toUpperCase() + p.status.slice(1)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="profit-empty">
            <span className="empty-icon">🛒</span>
            No sold products found. Start selling to see profit data here!
          </div>
        )}
      </div>

    </div>
  );
}

export default ProfitChart;
