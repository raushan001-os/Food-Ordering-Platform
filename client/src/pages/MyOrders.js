import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import API from '../api/axios';
import StatusBadge from '../components/StatusBadge';

const MyOrders = () => {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const successBanner = location.state?.orderSuccess || '';

  const fetchMyOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await API.get('/orders/my-orders');
      setOrders(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyOrders();
  }, []);

  return (
    <div className="container page">
      <div className="page-header flex-between">
        <div>
          <h1>My Orders</h1>
          <p>View your order history and track current delivery status.</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={fetchMyOrders}>
          Refresh Status
        </button>
      </div>

      {successBanner && <div className="alert alert-success">{successBanner}</div>}
      {loading && <p className="info-msg">Loading your orders...</p>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && orders.length === 0 && (
        <div className="empty-state">
          <p>You have not placed any orders yet.</p>
          <Link to="/menu" className="btn btn-primary">
            Order Now
          </Link>
        </div>
      )}

      <div className="orders-list">
        {orders.map((order) => (
          <div key={order._id} className="order-card">
            <div className="order-card-header">
              <div>
                <span className="order-id">Order #{order._id.slice(-8).toUpperCase()}</span>
                <p className="order-date">
                  Placed on {new Date(order.orderDate || order.createdAt).toLocaleString()}
                </p>
              </div>
              <StatusBadge status={order.status} />
            </div>

            <div className="order-items-table">
              {order.items.map((item, idx) => (
                <div key={`${order._id}-${idx}`} className="order-item-row">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="order-card-footer">
              <div className="order-address">
                <strong>Delivery Address:</strong> {order.deliveryAddress}
                {order.phone ? ` • Phone: ${order.phone}` : ''}
              </div>
              <div className="order-total">
                Total: <strong>₹{order.totalAmount.toFixed(2)}</strong>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyOrders;
