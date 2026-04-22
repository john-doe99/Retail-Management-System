import { useEffect, useState, useContext, useRef } from "react";
import axios from "../api/axios";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import "../styles/Billing.css";

export default function Billing() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [discount, setDiscount] = useState(0);
  const [barcodeInput, setBarcodeInput] = useState("");
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const barcodeRef = useRef(""); // ref to always get live value

  useEffect(() => {
    axios
      .get("/products")
      .then((res) => setProducts(res.data))
      .catch((err) => console.log(err));
  }, []);

  const addToCart = (product) => {
    const existingItem = cart.find((item) => item._id === product._id);
    if (existingItem) {
      if (existingItem.qty >= product.stock) {
        alert("Wait! Not enough stock left.");
        return;
      }
      setCart(
        cart.map((item) =>
          item._id === product._id ? { ...item, qty: item.qty + 1 } : item
        )
      );
    } else {
      if (product.stock <= 0) {
        alert("Sorry, this item is out of stock.");
        return;
      }
      setCart([...cart, { ...product, qty: 1 }]);
    }
    setTotal((prev) => prev + product.price);
  };

  const removeFromCart = (productId) => {
    const item = cart.find((i) => i._id === productId);
    if (!item) return;

    if (item.qty > 1) {
      setCart(
        cart.map((i) =>
          i._id === productId ? { ...i, qty: i.qty - 1 } : i
        )
      );
    } else {
      setCart(cart.filter((i) => i._id !== productId));
    }
    setTotal((prev) => prev - item.price);
  };

  const handleBarcodeScan = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const query = barcodeRef.current.trim().toLowerCase();
      if (!query) return;
      // Match by product ID (number) or by product name (partial, case-insensitive)
      const scannedProduct = products.find(p =>
        p._id.toString() === query ||
        p.name.toLowerCase().includes(query)
      );
      if (scannedProduct) {
        addToCart(scannedProduct);
        setBarcodeInput("");
        barcodeRef.current = "";
      } else {
        alert(`No product found for: "${barcodeRef.current}". Try the product name or ID.`);
        setBarcodeInput("");
        barcodeRef.current = "";
      }
    }
  };

  const finalTotal = Math.max(0, total - discount);

  const handleConfirmPayment = async () => {
    if (cart.length === 0) {
      alert("Your cart is empty! Add some products first.");
      return;
    }

    if (!customerName.trim()) {
      alert("Please provide the Customer's Name to complete the order.");
      return;
    }

    const confirmMsg = `Complete order for ₹${finalTotal} via ${paymentMethod}?`;
    if (!window.confirm(confirmMsg)) return;

    try {
      // 1. Create Order
      const orderRes = await axios.post("/orders", {
        user_id: user?.id || 1, // Use logged in user ID
        customer_name: customerName,
        phone: customerPhone,
        total_amount: finalTotal,
        products: cart.map((item) => ({
          id: item._id,
          qty: item.qty,
          price: item.price
        }))
      });

      const orderId = orderRes.data._id;

      // 2. Create Payment Record
      await axios.post("/payments", {
        _id: Date.now(),
        order_id: orderId,
        amount: finalTotal,
        payment_method: paymentMethod
      });

      setReceiptData({
        orderId,
        customerName,
        total: finalTotal,
        discountApplied: discount,
        paymentMethod,
        items: [...cart],
        phone: customerPhone || 'Not Registered'
      });
      setShowReceipt(true);

      setCart([]);
      setTotal(0);
      setCustomerName("");
      // Removed navigate here, it will be done on modal close
    } catch (err) {
      console.error("Order process failed:", err);
      alert("Oops! Something went wrong while processing the order.");
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="billing-container">
      <div className="billing-header">
        <h1>POS Billing Terminal 🛒</h1>
        {user?.role !== "User" && (
            <button className="back-btn" onClick={() => navigate(user?.role === "Staff" ? "/staff-dashboard" : "/dashboard")}>
              Dashboard
            </button>
        )}
      </div>

      <div className="billing-grid">
        {/* Step 1: Product select */}
        <div className="product-section">
          <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
            <input
              type="text"
              className="search-bar"
              placeholder="🔍 Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ flex: 2 }}
            />
            <input
              type="text"
              className="search-bar"
              placeholder="📟 Barcode Scanner..."
              value={barcodeInput}
              onChange={(e) => {
                setBarcodeInput(e.target.value);
                barcodeRef.current = e.target.value;
              }}
              onKeyDown={handleBarcodeScan}
              style={{ flex: 1, backgroundColor: '#f0fdf4', border: '1px solid #10b981' }}
            />
          </div>
          <div className="product-list">
            {filteredProducts.map((p) => (
              <div key={p._id} className="product-card">
                <div className="product-info">
                  <div className="name">{p.name}</div>
                  <div className="details">{p.category} | Available: <span style={{ color: p.stock < 5 ? "#ff4d4f" : "#52c41a", fontWeight: 'bold' }}>{p.stock}</span></div>
                  <div className="price">₹{p.price}</div>
                </div>
                {/* Step 2: Quantity (Add logic) */}
                <button
                  className="add-btn"
                  onClick={() => addToCart(p)}
                  disabled={p.stock <= 0}
                >
                  {p.stock > 0 ? "Add to Order" : "No Stock"}
                </button>
              </div>
            ))}
            {filteredProducts.length === 0 && (
              <div className="empty-cart-msg">No products found matching your search.</div>
            )}
          </div>
        </div>

        {/* Step 3: Create Order & Step 5: Payment */}
        <div className="receipt-section">
          <div className="receipt-title">Order Receipt</div>
          
          {/* Customer Input */}
          <div className="customer-input-group" style={{ display: 'flex', gap: '10px' }}>
            <div style={{ flex: 1 }}>
              <label>👤 Customer Name</label>
              <input
                type="text"
                placeholder="Who is buying?"
                className="customer-input"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label>📱 Phone Number</label>
              <input
                type="text"
                placeholder="Required for SMS"
                className="customer-input"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </div>
          </div>

          {/* Cart Contents */}
          <div className="cart-items">
            {cart.map((item) => (
              <div key={item._id} className="cart-item">
                <div className="cart-item-info">
                  <div className="name">{item.name}</div>
                  <div className="price-tag">₹{item.price} per unit</div>
                </div>
                <div className="qty-controls">
                  <button className="qty-btn" onClick={() => removeFromCart(item._id)}>−</button>
                  <span className="qty">{item.qty}</span>
                  <button className="qty-btn" onClick={() => addToCart(item)}>+</button>
                </div>
                <div className="item-total">₹{item.price * item.qty}</div>
              </div>
            ))}
            {cart.length === 0 && (
              <div className="empty-cart-msg">
                <p style={{ fontSize: "1.2rem", color: "#ddd" }}>🛒 Empty Tray</p>
                <p>Select items from the left to begin.</p>
              </div>
            )}
          </div>

          {/* Step 4: Auto Total Amount */}
          <div className="receipt-footer">
            <div className="total-row" style={{ fontSize: '1rem', color: '#666', marginBottom: '5px' }}>
              <span className="total-label">Subtotal :</span>
              <span className="total-value">₹{total}</span>
            </div>
            <div className="total-row" style={{ fontSize: '1rem', color: '#ef4444', marginBottom: '10px' }}>
              <span className="total-label">Discount Applied (-) :</span>
              <input 
                type="number" 
                value={discount} 
                onChange={(e) => setDiscount(Number(e.target.value))} 
                style={{ width: '80px', padding: '5px', textAlign: 'right', border: '1px solid #ccc', borderRadius: '4px' }} 
              />
            </div>
            <div className="total-row" style={{ marginTop: '10px', paddingTop: '10px', borderTop: '2px dashed #ccc' }}>
              <span className="total-label" style={{ fontWeight: 'bold' }}>Grand Total :</span>
              <span className="total-value" style={{ fontWeight: 'bold', color: 'var(--success)', fontSize: '1.5rem' }}>₹{finalTotal}</span>
            </div>

            {/* Payment Method */}
            <div className="payment-method-group">
              <label>💳 Payment Method</label>
              <select
                className="payment-select"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="Cash">💵 Cash</option>
                <option value="Card">💳 Card</option>
                <option value="UPI">📱 UPI / QR</option>
              </select>
            </div>

            {/* Confirm Payment / Create Order */}
            <button
              className="confirm-btn"
              onClick={handleConfirmPayment}
              disabled={cart.length === 0 || !customerName.trim()}
            >
              Confirm & Print Receipt
            </button>
            
            {cart.length > 0 && (
              <button 
                onClick={() => { if(window.confirm('Clear current order?')) {setCart([]); setTotal(0);}}} 
                style={{ width: '100%', background: 'none', border: 'none', color: '#ff4d4f', marginTop: '15px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                Reset Order
              </button>
            )}
          </div>
        </div>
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
            <h2 style={{ textAlign: 'center', color: 'var(--success)', marginBottom: '10px' }}>Payment Successful!</h2>
            <div style={{ textAlign: 'center', marginBottom: '20px', color: '#666' }}>
              Order #{receiptData.orderId}
            </div>
            
            <div style={{ borderTop: '1px dashed #ccc', borderBottom: '1px dashed #ccc', padding: '15px 0', marginBottom: '20px' }}>
              <p><strong>Customer:</strong> {receiptData.customerName}</p>
              <p><strong>Method:</strong> {receiptData.paymentMethod}</p>
              <div style={{ marginTop: '10px' }}>
                {receiptData.items.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                    <span>{item.name} x {item.qty}</span>
                    <span>₹{item.price * item.qty}</span>
                  </div>
                ))}
              </div>
              {receiptData.discountApplied > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#ef4444', marginTop: '5px' }}>
                  <span>Discount</span>
                  <span>- ₹{receiptData.discountApplied}</span>
                </div>
              )}
              <h3 style={{ display: 'flex', justifyContent: 'space-between', marginTop: '15px' }}>
                <span>Total Paid:</span>
                <span>₹{receiptData.total}</span>
              </h3>
            </div>
            
            <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
              <p style={{ margin: 0, color: '#166534', fontSize: '0.9rem', lineHeight: '1.4' }}>
                💬 <strong>SMS Sent to {receiptData.phone}:</strong><br/>
                "A sum of ₹{receiptData.total} has been debited from your account for your recent purchase at Retail POS. Order #{receiptData.orderId}."
              </p>
            </div>
            
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                className="confirm-btn"
                style={{ flex: 1, backgroundColor: '#3b82f6' }}
                onClick={() => window.print()}
              >
                🖨️ Print Invoice
              </button>
              <button 
                className="confirm-btn"
                style={{ flex: 1 }}
                onClick={() => {
                  setShowReceipt(false);
                  navigate("/payments");
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}