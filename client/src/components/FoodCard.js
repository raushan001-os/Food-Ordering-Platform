import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop';

const FoodCard = ({ food }) => {
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState('');

  const handleAdd = async () => {
    setAdding(true);
    setFeedback('');
    try {
      await addToCart(food, 1);
      setFeedback('Added!');
      setTimeout(() => setFeedback(''), 1400);
    } catch (error) {
      setFeedback(error.response?.data?.message || error.message || 'Error');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="food-card">
      <Link to={`/foods/${food._id}`} className="food-card-img-wrap">
        <img
          src={food.image || FALLBACK_IMAGE}
          alt={food.name}
          className="food-card-img"
          onError={(e) => {
            e.target.src = FALLBACK_IMAGE;
          }}
        />
        <span className="food-category-pill">{food.category}</span>
        {!food.isAvailable && <span className="unavailable-overlay">Unavailable</span>}
      </Link>

      <div className="food-card-body">
        <div className="food-card-header">
          <Link to={`/foods/${food._id}`} className="food-card-title">
            {food.name}
          </Link>
          <span className="food-card-price">₹{food.price.toFixed(2)}</span>
        </div>

        <p className="food-card-desc">
          {food.description.length > 75
            ? `${food.description.slice(0, 75)}...`
            : food.description}
        </p>

        <div className="food-card-actions">
          <Link to={`/foods/${food._id}`} className="btn btn-outline btn-sm">
            Details
          </Link>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={!food.isAvailable || adding}
            onClick={handleAdd}
          >
            {!food.isAvailable
              ? 'Out of Stock'
              : feedback || (adding ? 'Adding...' : 'Add to Cart')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FoodCard;
