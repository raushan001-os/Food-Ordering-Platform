import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalItems } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="brand-icon">🍔</span>
          <span>FoodExpress</span>
        </Link>

        <button
          className="navbar-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <nav className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" end onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/menu" onClick={closeMenu}>
            Menu
          </NavLink>

          {isAuthenticated && (
            <NavLink to="/my-orders" onClick={closeMenu}>
              My Orders
            </NavLink>
          )}

          {isAdmin && (
            <NavLink to="/admin" onClick={closeMenu}>
              Admin Panel
            </NavLink>
          )}

          <NavLink to="/cart" className="cart-link" onClick={closeMenu}>
            <span>🛒 Cart</span>
            <span className="cart-badge">{totalItems}</span>
          </NavLink>

          {isAuthenticated ? (
            <div className="nav-user-group">
              <NavLink to="/profile" onClick={closeMenu}>
                {user?.name?.split(' ')[0] || 'Profile'}
              </NavLink>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <div className="nav-user-group">
              <NavLink to="/login" onClick={closeMenu}>
                Login
              </NavLink>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
