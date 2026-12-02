import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../api/axios';
import FoodCard from '../components/FoodCard';

const FoodMenu = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    API.get('/foods/categories')
      .then((res) => setCategories(res.data))
      .catch(() => {});
  }, []);

  const fetchFoods = useCallback(async (searchText, category) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (searchText.trim()) params.search = searchText.trim();
      if (category && category !== 'All') params.category = category;

      const res = await API.get('/foods', { params });
      setFoods(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch food items');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFoods(search, selectedCategory);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, selectedCategory, fetchFoods]);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    if (category === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', category);
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="container page">
      <div className="page-header">
        <h1>Food Menu</h1>
        <p>Search dishes or filter by category to find your favorite meal.</p>
      </div>

      <div className="menu-controls">
        <input
          type="text"
          className="search-input"
          placeholder="Search food by name, category, or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="filter-tabs">
          <button
            type="button"
            className={`filter-tab ${selectedCategory === 'All' ? 'active' : ''}`}
            onClick={() => handleCategoryChange('All')}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-tab ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => handleCategoryChange(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading && <p className="info-msg">Loading menu...</p>}
      {error && <p className="alert alert-error">{error}</p>}

      {!loading && !error && foods.length === 0 && (
        <div className="empty-state">
          <p>No food items matched your search or filter.</p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setSearch('');
              handleCategoryChange('All');
            }}
          >
            Reset Filters
          </button>
        </div>
      )}

      <div className="food-grid">
        {foods.map((food) => (
          <FoodCard key={food._id} food={food} />
        ))}
      </div>
    </div>
  );
};

export default FoodMenu;
