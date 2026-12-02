import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Checkout = () => {
  const { user } = useAuth();
  const { cartItems, totalAmount, refreshCart } = useCart();
  const navigate = useNavigate();

  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [error, setError] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    if (user) {
      setDeliveryAddress((prev) => prev || user.address || '');
      setPhone((prev) => prev || user.phone || '');
    }
  }, [user]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (!deliveryAddress.trim()) {
      setError('Please enter a delivery address.');
      return;
    }

    if (cartItems.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    setPlacingOrder(true);
    try {
      const payload = {
        deliveryAddress: deliveryAddress.trim(),
        phone: phone.trim(),
        items: cartItems.map((entry) => ({
          foodItemId: entry.foodItem._id,
          quantity: entry.quantity,
        })),
      };

      await API.post('/orders', payload);
      await refreshCart();
      navigate('/my-orders', {
        state: { orderSuccess: 'Order placed successfully! You can track its status below.' },
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="container page">
        <div className="empty-state">
          <h2>Checkout</h2>
          <p>Your cart is empty. Add food items before checking out.</p>
          <Link to="/menu" className="btn btn-primary">
            Browse Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page">
      <div className="page-header">
        <h1>Checkout</h1>
        <p>Confirm your delivery details and place your order (Cash on Delivery).</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="cart-layout">
        <form className="card form" onSubmit={handlePlaceOrder}>
          <h3>Delivery Details</h3>

          <div className="form-group">
            <label htmlFor="customerName">Customer Name</label>
            <input id="customerName" type="text" value={user?.name || ''} disabled />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Contact Phone</label>
            <input
              id="phone"
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter phone number"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="deliveryAddress">Delivery Address</label>
            <textarea
              id="deliveryAddress"
              rows="3"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Flat / House No., Street, Landmark, City, PIN"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={placingOrder}>
            {placingOrder ? 'Placing Order...' : `Place Order (₹${totalAmount.toFixed(2)})`}
          </button>
        </form>

        <aside className="cart-summary">
          <h3>Order Items</h3>
          <div className="checkout-items">
            {cartItems.map(({ foodItem, quantity }) => (
              <div key={foodItem._id} className="summary-row">
                <span>
                  {foodItem.name} × {quantity}
                </span>
                <span>₹{(foodItem.price * quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <hr />
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>₹{totalAmount.toFixed(2)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Checkout;
