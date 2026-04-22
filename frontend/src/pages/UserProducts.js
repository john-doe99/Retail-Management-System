import React, { useState, useEffect, useContext } from "react";
import API from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import "../styles/theme.css";

function UserProducts() {
  const [products, setProducts] = useState([]);
  const [activeOrder, setActiveOrder] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const { user, logout } = useContext(AuthContext);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = () => {
    API.get("/products")
      .then((res) => setProducts(res.data))
      .catch((err) => console.log("Error fetching products:", err));
  };

  const handleCreateOrder = (product) => {
    if (product.stock <= 0) return;

    const orderData = {
      user_id: user.id,
      customer_name: user.name || "Customer",
      total_amount: product.price,
      products: [{ id: product._id, qty: 1, price: product.price }]
    };

    API.post("/orders", orderData)
      .then((res) => {
        setReceiptData({
          orderId: res.data._id,
          customerName: user.name || "Customer",
          productName: product.name,
          total: product.price,
          phone: user?.phone || 'Not Registered'
        });
        setShowReceipt(true);
        setActiveOrder(res.data);
        fetchProducts(); // Refresh stock
      })
      .catch((err) => alert("Error creating order: " + err.message));
  };

  const handleCancelOrder = () => {
    if (!activeOrder) return;

    if (window.confirm("Are you sure you want to cancel your order?")) {
      API.delete(`/orders/${activeOrder._id}`)
        .then(() => {
          alert("Order cancelled successfully.");
          setActiveOrder(null);
          fetchProducts(); // Refresh stock
        })
        .catch((err) => alert("Error cancelling order: " + err.message));
    }
  };



  return (
    <div className="premium-page">
      <div className="page-header">
        <h1 className="page-title">Welcome, {user.name} 👋</h1>
        <button className="btn-premium" style={{ backgroundColor: "var(--danger)", color: "white" }} onClick={logout}>
          Logout
        </button>
      </div>

      <div style={{ marginBottom: '30px', display: 'flex', gap: '15px' }}>
        {activeOrder && (
          <div className="glass-card" style={{ padding: '20px', border: '1px solid var(--primary)', display: 'flex', alignItems: 'center', gap: '20px' }}>
            <span style={{ fontWeight: '700' }}>Active Order: #{activeOrder._id}</span>
            <button className="btn-premium" style={{ backgroundColor: 'var(--danger)', color: 'white', padding: '8px 16px' }} onClick={handleCancelOrder}>
              Cancel Order
            </button>
          </div>
        )}
      </div>

      <div className="stats-grid">
        {products.map((p) => (
          <div key={p._id} className="stat-card">
            <h3 style={{ margin: '0 0 10px 0', fontSize: '1.25rem' }}>{p.name}</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '15px' }}>{p.category}</p>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '15px' }}>
              ₹{p.price.toLocaleString()}
            </div>
            
            <div style={{ marginBottom: '20px' }}>
              {p.stock > 0 ? (
                <span className="badge" style={{ backgroundColor: '#d1fae5', color: '#065f46' }}>
                  Available: {p.stock}
                </span>
              ) : (
                <span className="badge" style={{ backgroundColor: '#fee2e2', color: '#991b1b' }}>
                  Out of Stock
                </span>
              )}
            </div>

            <button 
              className="btn-premium" 
              style={{ 
                width: '100%', 
                backgroundColor: p.stock > 0 ? 'var(--primary)' : '#cbd5e1', 
                color: 'white',
                cursor: p.stock > 0 ? 'pointer' : 'not-allowed'
              }}
              disabled={p.stock <= 0}
              onClick={() => handleCreateOrder(p)}
            >
              {p.stock > 0 ? "Add to Order" : "Unavailable"}
            </button>
          </div>
        ))}
      </div>

      {showReceipt && receiptData && (
        <div className="modal-overlay" style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
            backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, 
            display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div className="receipt-modal" style={{
              background: 'white', padding: '30px', borderRadius: '10px', 
              width: '400px', boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
          }}>
            <h2 style={{ textAlign: 'center', color: 'var(--success)', marginBottom: '10px' }}>Order Confirmed!</h2>
            <div style={{ textAlign: 'center', marginBottom: '20px', color: '#666' }}>
              Order #{receiptData.orderId}
            </div>
            
            <div style={{ borderTop: '1px dashed #ccc', borderBottom: '1px dashed #ccc', padding: '15px 0', marginBottom: '20px' }}>
              <p><strong>Customer:</strong> {receiptData.customerName}</p>
              <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span>{receiptData.productName}</span>
                <span>₹{receiptData.total}</span>
              </div>
              <h3 style={{ display: 'flex', justifyContent: 'space-between', marginTop: '15px' }}>
                <span>Total:</span>
                <span>₹{receiptData.total}</span>
              </h3>
            </div>
            
            <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
              <p style={{ margin: 0, color: '#166534', fontSize: '0.9rem', lineHeight: '1.4' }}>
                💬 <strong>SMS Sent to {receiptData.phone}:</strong><br/>
                "A sum of ₹{receiptData.total} has been debited from your account for your recent purchase. Order #{receiptData.orderId}."
              </p>
            </div>
            
            <button 
              className="confirm-btn"
              style={{ width: '100%', backgroundColor: 'var(--primary)', color: 'white', border: 'none', padding: '10px', borderRadius: '5px', cursor: 'pointer' }}
              onClick={() => setShowReceipt(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default UserProducts;
