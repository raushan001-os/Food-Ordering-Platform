import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop';

const Cart = () => {
  const {
    cartItems,
    totalItems,
    totalAmount,
    cartLoading,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const handleQtyChange = async (foodItemId, newQty) => {
    setError('');
    try {
      await updateQuantity(foodItemId, newQty);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update quantity');
    }
  };

  const handleRemove = async (foodItemId) => {
    setError('');
    try {
      await removeFromCart(foodItemId);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not remove item');
    }
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
      return;
    }
    navigate('/checkout');
  };

  if (cartLoading) {
    return <div className="container page">Loading your cart...</div>;
  }

  return (
    <div className="container page">
      <div className="page-header flex-between">
        <div>
          <h1>Your Cart</h1>
          <p>{totalItems} item(s) in your cart</p>
        </div>
        {cartItems.length > 0 && (
          <button type="button" className="btn btn-outline btn-sm" onClick={clearCart}>
            Clear Cart
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {cartItems.length === 0 ? (
        <div className="empty-state">
          <p>Your cart is empty right now.</p>
          <Link to="/menu" className="btn btn-primary">
            Browse Food Menu
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-list">
            {cartItems.map(({ foodItem, quantity }) => (
              <div key={foodItem._id} className="cart-item">
                <img
                  src={foodItem.image || FALLBACK_IMAGE}
                  alt={foodItem.name}
                  className="cart-item-img"
                  onError={(e) => {
                    e.target.src = FALLBACK_IMAGE;
                  }}
                />
                <div className="cart-item-info">
                  <Link to={`/foods/${foodItem._id}`} className="cart-item-title">
                    {foodItem.name}
                  </Link>
                  <p className="cart-item-meta">
                    {foodItem.category} • ₹{foodItem.price.toFixed(2)} each
                  </p>
                </div>

                <div className="qty-control">
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => handleQtyChange(foodItem._id, quantity - 1)}
                  >
                    −
                  </button>
                  <span className="qty-value">{quantity}</span>
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => handleQtyChange(foodItem._id, quantity + 1)}
                  >
                    +
                  </button>
                </div>

                <div className="cart-item-subtotal">
                  ₹{(foodItem.price * quantity).toFixed(2)}
                </div>

                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => handleRemove(foodItem._id)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <aside className="cart-summary">
            <h3>Order Summary</h3>
            <div className="summary-row">
              <span>Items ({totalItems})</span>
              <span>₹{totalAmount.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Delivery Fee</span>
              <span>Free</span>
            </div>
            <hr />
            <div className="summary-row summary-total">
              <span>Total Amount</span>
              <span>₹{totalAmount.toFixed(2)}</span>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={handleCheckout}
            >
              {isAuthenticated ? 'Proceed to Checkout' : 'Login to Checkout'}
            </button>
          </aside>
        </div>
      )}
    </div>
  );
};

export default Cart;
