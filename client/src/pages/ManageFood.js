import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';

const DEFAULT_CATEGORIES = [
  'Pizza',
  'Burgers',
  'Indian',
  'Chinese',
  'Pasta',
  'Salads',
  'Desserts',
  'Beverages',
];

const INITIAL_FORM = {
  name: '',
  category: 'Pizza',
  price: '',
  image: '',
  description: '',
  isAvailable: true,
};

const ManageFood = () => {
  const [foods, setFoods] = useState([]);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchFoods = async () => {
    setLoading(true);
    try {
      const res = await API.get('/foods');
      setFoods(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load food items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFoods();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const resetForm = () => {
    setFormData(INITIAL_FORM);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);

    try {
      const payload = {
        ...formData,
        price: Number(formData.price),
      };

      if (editingId) {
        const res = await API.put(`/foods/${editingId}`, payload);
        setFoods((prev) => prev.map((f) => (f._id === editingId ? res.data : f)));
        setMessage('Food item updated successfully!');
      } else {
        const res = await API.post('/foods', payload);
        setFoods((prev) => [res.data, ...prev]);
        setMessage('Food item added successfully!');
      }
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save food item');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (food) => {
    setEditingId(food._id);
    setFormData({
      name: food.name,
      category: food.category,
      price: food.price,
      image: food.image || '',
      description: food.description,
      isAvailable: food.isAvailable,
    });
    setMessage('');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    setMessage('');
    setError('');
    try {
      await API.delete(`/foods/${id}`);
      setFoods((prev) => prev.filter((f) => f._id !== id));
      if (editingId === id) resetForm();
      setMessage(`"${name}" deleted successfully.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete food item');
    }
  };

  const handleToggleAvailability = async (food) => {
    try {
      const res = await API.put(`/foods/${food._id}`, {
        isAvailable: !food.isAvailable,
      });
      setFoods((prev) => prev.map((f) => (f._id === food._id ? res.data : f)));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update availability');
    }
  };

  return (
    <div className="container page">
      <div className="page-header flex-between">
        <div>
          <h1>Manage Food Items</h1>
          <p>Add new dishes, edit existing items, or update availability.</p>
        </div>
        <div className="admin-nav-actions">
          <Link to="/admin" className="btn btn-outline btn-sm">
            ← Dashboard
          </Link>
          <Link to="/admin/orders" className="btn btn-outline btn-sm">
            Manage Orders
          </Link>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card mb-2">
        <h3>{editingId ? 'Edit Food Item' : 'Add New Food Item'}</h3>
        <form onSubmit={handleSubmit} className="form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="foodName">Food Name</label>
              <input
                id="foodName"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Farm Fresh Pizza"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="foodCategory">Category</label>
              <select
                id="foodCategory"
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                {DEFAULT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="foodPrice">Price (₹)</label>
              <input
                id="foodPrice"
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                placeholder="249"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="foodImage">Image URL (optional)</label>
            <input
              id="foodImage"
              name="image"
              type="text"
              value={formData.image}
              onChange={handleChange}
              placeholder="https://images.unsplash.com/..."
            />
          </div>

          <div className="form-group">
            <label htmlFor="foodDescription">Description</label>
            <textarea
              id="foodDescription"
              name="description"
              rows="2"
              value={formData.description}
              onChange={handleChange}
              placeholder="Short description of the dish..."
              required
            />
          </div>

          <div className="form-checkbox">
            <input
              id="foodAvailable"
              name="isAvailable"
              type="checkbox"
              checked={formData.isAvailable}
              onChange={handleChange}
            />
            <label htmlFor="foodAvailable">Available for ordering</label>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Food Item' : 'Add Food Item'}
            </button>
            {editingId && (
              <button type="button" className="btn btn-outline" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <h3>All Food Items ({foods.length})</h3>
        {loading ? (
          <p className="info-msg">Loading food items...</p>
        ) : foods.length === 0 ? (
          <p className="info-msg">No food items found.</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Dish</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {foods.map((food) => (
                  <tr key={food._id}>
                    <td>
                      <div className="table-food-cell">
                        <img
                          src={
                            food.image ||
                            'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop'
                          }
                          alt={food.name}
                          className="table-thumb"
                        />
                        <span>{food.name}</span>
                      </div>
                    </td>
                    <td>{food.category}</td>
                    <td>₹{food.price.toFixed(2)}</td>
                    <td>
                      <button
                        type="button"
                        className={`availability-btn ${food.isAvailable ? 'in-stock' : 'out-stock'}`}
                        onClick={() => handleToggleAvailability(food)}
                      >
                        {food.isAvailable ? 'Available' : 'Unavailable'}
                      </button>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleEdit(food)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(food._id, food.name)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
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

export default ManageFood;
