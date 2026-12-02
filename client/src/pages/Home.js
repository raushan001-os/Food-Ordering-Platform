import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import FoodCard from '../components/FoodCard';

const Home = () => {
  const [featuredFoods, setFeaturedFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [foodsRes, catRes] = await Promise.all([
          API.get('/foods?available=true'),
          API.get('/foods/categories'),
        ]);
        setFeaturedFoods(foodsRes.data.slice(0, 6));
        setCategories(catRes.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load menu items');
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  return (
    <div className="home-page">
      <section className="hero">
        <div className="container hero-content">
          <div className="hero-text">
            <h1>Fresh Food Delivered Fast to Your Doorstep</h1>
            <p>
              Browse our curated menu of pizzas, burgers, Indian classics, pasta,
              and desserts. Simple ordering and real-time order status updates.
            </p>
            <div className="hero-actions">
              <Link to="/menu" className="btn btn-primary">
                Browse Full Menu
              </Link>
              <Link to="/my-orders" className="btn btn-outline-light">
                Track My Orders
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-header">
          <h2>Browse by Category</h2>
          <Link to="/menu" className="link-accent">
            View All →
          </Link>
        </div>
        <div className="category-chips">
          {categories.map((cat) => (
            <Link
              key={cat}
              to={`/menu?category=${encodeURIComponent(cat)}`}
              className="category-chip"
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section-header">
          <h2>Popular Dishes</h2>
          <Link to="/menu" className="link-accent">
            See All Dishes →
          </Link>
        </div>

        {loading && <p className="info-msg">Loading delicious dishes...</p>}
        {error && <p className="alert alert-error">{error}</p>}

        {!loading && !error && featuredFoods.length === 0 && (
          <p className="info-msg">No food items available yet.</p>
        )}

        <div className="food-grid">
          {featuredFoods.map((food) => (
            <FoodCard key={food._id} food={food} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
