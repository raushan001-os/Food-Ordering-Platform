import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import StatusBadge from '../components/StatusBadge';

const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const ManageOrders = () => {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchOrders = useCallback(async (filterStatus) => {
    setLoading(true);
    setError('');
    try {
      const params = filterStatus && filterStatus !== 'All' ? { status: filterStatus } : {};
      const res = await API.get('/orders', { params });
      setOrders(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders(statusFilter);
  }, [statusFilter, fetchOrders]);

  const handleStatusChange = async (orderId, newStatus) => {
    setMessage('');
    setError('');
    try {
      const res = await API.put(`/orders/${orderId}/status`, { status: newStatus });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.data : o)));
      setMessage(`Order #${orderId.slice(-8).toUpperCase()} updated to "${newStatus}".`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update order status');
    }
  };

  return (
    <div className="container page">
      <div className="page-header flex-between">
        <div>
          <h1>Manage Orders</h1>
          <p>View customer orders and update delivery status.</p>
        </div>
        <div className="admin-nav-actions">
          <Link to="/admin" className="btn btn-outline btn-sm">
            ← Dashboard
          </Link>
          <Link to="/admin/foods" className="btn btn-outline btn-sm">
            Manage Food
          </Link>
        </div>
      </div>

      <div className="filter-tabs mb-1">
        {['All', ...ORDER_STATUSES].map((status) => (
          <button
            key={status}
            type="button"
            className={`filter-tab ${statusFilter === status ? 'active' : ''}`}
            onClick={() => setStatusFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      {loading && <p className="info-msg">Loading orders...</p>}

      {!loading && orders.length === 0 && (
        <div className="empty-state">
          <p>No orders found for this filter.</p>
        </div>
      )}

      <div className="orders-list">
        {orders.map((order) => (
          <div key={order._id} className="order-card">
            <div className="order-card-header">
              <div>
                <span className="order-id">Order #{order._id.slice(-8).toUpperCase()}</span>
                <p className="order-date">
                  Customer: <strong>{order.user?.name || 'Unknown'}</strong> (
                  {order.user?.email || 'No email'}) •{' '}
                  {new Date(order.orderDate || order.createdAt).toLocaleString()}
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
                <strong>Address:</strong> {order.deliveryAddress}
                {order.phone ? ` • Phone: ${order.phone}` : ''}
                <div className="order-total mt-05">
                  Total: <strong>₹{order.totalAmount.toFixed(2)}</strong>
                </div>
              </div>

              <div className="status-select-wrap">
                <label htmlFor={`status-${order._id}`}>Update Status:</label>
                <select
                  id={`status-${order._id}`}
                  value={order.status}
                  onChange={(e) => handleStatusChange(order._id, e.target.value)}
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ManageOrders;
