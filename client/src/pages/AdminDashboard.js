import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import StatusBadge from '../components/StatusBadge';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [statsRes, ordersRes] = await Promise.all([
          API.get('/orders/admin/stats'),
          API.get('/orders'),
        ]);
        setStats(statsRes.data);
        setRecentOrders(ordersRes.data.slice(0, 5));
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load admin dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return <div className="container page">Loading admin dashboard...</div>;
  }

  return (
    <div className="container page">
      <div className="page-header flex-between">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Manage menu items and track customer orders.</p>
        </div>
        <div className="admin-nav-actions">
          <Link to="/admin/foods" className="btn btn-primary">
            Manage Food
          </Link>
          <Link to="/admin/orders" className="btn btn-outline">
            Manage Orders
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">Total Food Items</span>
            <strong className="stat-value">{stats.totalFoods}</strong>
            <span className="stat-sub">{stats.availableFoods} available</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Total Orders</span>
            <strong className="stat-value">{stats.totalOrders}</strong>
            <span className="stat-sub">{stats.deliveredOrders} delivered</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Pending Orders</span>
            <strong className="stat-value">{stats.pendingOrders}</strong>
            <span className="stat-sub">Awaiting confirmation</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Total Revenue</span>
            <strong className="stat-value">₹{stats.totalRevenue.toFixed(2)}</strong>
            <span className="stat-sub">Excluding cancelled orders</span>
          </div>
        </div>
      )}

      <div className="card mt-2">
        <div className="section-header">
          <h3>Recent Orders</h3>
          <Link to="/admin/orders" className="link-accent">
            View All Orders →
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="info-msg">No orders have been placed yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td>#{order._id.slice(-8).toUpperCase()}</td>
                    <td>{order.user?.name || 'Customer'}</td>
                    <td>{order.items.reduce((sum, i) => sum + i.quantity, 0)} item(s)</td>
                    <td>₹{order.totalAmount.toFixed(2)}</td>
                    <td>
                      <StatusBadge status={order.status} />
                    </td>
                    <td>{new Date(order.orderDate || order.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
