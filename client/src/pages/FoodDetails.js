import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../api/axios';
import { useCart } from '../context/CartContext';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop';

const FoodDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [food, setFood] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const fetchFood = async () => {
      try {
        const res = await API.get(`/foods/${id}`);
        setFood(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Food item not found');
      } finally {
        setLoading(false);
      }
    };
    fetchFood();
  }, [id]);

  const handleAddToCart = async () => {
    setAdding(true);
    setMessage('');
    setError('');
    try {
      await addToCart(food, quantity);
      setMessage(`Added ${quantity} × ${food.name} to your cart!`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not add to cart');
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return <div className="container page">Loading food details...</div>;
  }

  if (error && !food) {
    return (
      <div className="container page">
        <div className="alert alert-error">{error}</div>
        <Link to="/menu" className="btn btn-outline">
          ← Back to Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="container page">
      <button type="button" className="btn btn-outline btn-sm mb-1" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className="details-card">
        <div className="details-img-wrap">
          <img
            src={food.image || FALLBACK_IMAGE}
            alt={food.name}
            className="details-img"
            onError={(e) => {
              e.target.src = FALLBACK_IMAGE;
            }}
          />
        </div>

        <div className="details-info">
          <div className="details-badges">
            <span className="food-category-tag">{food.category}</span>
            <span className={`availability-tag ${food.isAvailable ? 'in-stock' : 'out-stock'}`}>
              {food.isAvailable ? 'Available' : 'Currently Unavailable'}
            </span>
          </div>

          <h1>{food.name}</h1>
          <p className="details-price">₹{food.price.toFixed(2)}</p>
          <p className="details-desc">{food.description}</p>

          {message && <div className="alert alert-success">{message}</div>}
          {error && <div className="alert alert-error">{error}</div>}

          <div className="details-actions">
            <div className="qty-control">
              <button
                type="button"
                className="qty-btn"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={!food.isAvailable}
              >
                −
              </button>
              <span className="qty-value">{quantity}</span>
              <button
                type="button"
                className="qty-btn"
                onClick={() => setQuantity((q) => q + 1)}
                disabled={!food.isAvailable}
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              disabled={!food.isAvailable || adding}
              onClick={handleAddToCart}
            >
              {!food.isAvailable
                ? 'Unavailable'
                : adding
                ? 'Adding...'
                : `Add to Cart (₹${(food.price * quantity).toFixed(2)})`}
            </button>

            <Link to="/cart" className="btn btn-outline">
              Go to Cart
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodDetails;
