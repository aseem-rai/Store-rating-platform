import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { storesAPI, ratingsAPI } from '../api';
import RatingComponent from '../components/RatingComponent';
import '../styles/Stores.css';

export const Stores = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('ASC');
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const pageSize = 10;

  useEffect(() => {
    fetchStores();
  }, [search, sortBy, order, page]);

  const fetchStores = async () => {
    setLoading(true);
    try {
      const response = await storesAPI.getAllStores({
        skip: page * pageSize,
        take: pageSize,
        search,
        sortBy,
        order,
      });
      setStores(response.data.stores);
      setTotal(response.data.total);
    } catch (error) {
      console.error('Error fetching stores:', error);
      alert('Failed to load stores');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(0);
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setOrder(order === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(field);
      setOrder('ASC');
    }
    setPage(0);
  };

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="stores-container">
      <nav className="navbar navbar-user">
        <div className="nav-brand">
          ⭐ Store Rating Platform
          <span className="role-badge user-badge">NORMAL USER</span>
        </div>
        <div className="nav-actions">
          <span className="user-info">{user.name}</span>
          <button onClick={() => setShowPasswordForm(!showPasswordForm)}>
            Change Password
          </button>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </nav>

      {showPasswordForm && <PasswordForm setShowPasswordForm={setShowPasswordForm} />}

      <div className="search-section">
        <input
          type="text"
          placeholder="Search stores by name or address..."
          value={search}
          onChange={handleSearch}
        />
      </div>

      <div className="stores-list">
        <div className="table-header">
          <div
            className="header-cell sortable"
            onClick={() => handleSort('name')}
          >
            Store Name {sortBy === 'name' && `(${order})`}
          </div>
          <div className="header-cell">Address</div>
          <div className="header-cell">Overall Rating</div>
          <div className="header-cell">Your Rating</div>
          <div className="header-cell">Action</div>
        </div>

        {loading ? (
          <div className="loading">Loading stores...</div>
        ) : stores.length === 0 ? (
          <div className="no-data">No stores found</div>
        ) : (
          stores.map((store) => (
            <StoreRow key={store.id} store={store} onRatingUpdate={fetchStores} />
          ))
        )}
      </div>

      <div className="pagination">
        <button
          onClick={() => setPage(Math.max(0, page - 1))}
          disabled={page === 0}
        >
          Previous
        </button>
        <span>
          Page {page + 1} of {totalPages}
        </span>
        <button
          onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
          disabled={page >= totalPages - 1}
        >
          Next
        </button>
      </div>
    </div>
  );
};

const StoreRow = ({ store, onRatingUpdate }) => {
  const [userRating, setUserRating] = useState(null);
  const [showRatingForm, setShowRatingForm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUserRating();
  }, [store.id]);

  const fetchUserRating = async () => {
    try {
      const response = await storesAPI.getUserRating(store.id);
      setUserRating(response.data.rating);
    } catch (error) {
      console.error('Error fetching user rating:', error);
    }
  };

  const handleRatingSubmit = async (rating) => {
    setLoading(true);
    try {
      await ratingsAPI.submitRating(store.id, { rating });
      setUserRating(rating);
      setShowRatingForm(false);
      onRatingUpdate();
    } catch (error) {
      console.error('Error submitting rating:', error);
      alert('Failed to submit rating');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="store-row">
        <div className="cell">{store.name}</div>
        <div className="cell">{store.address}</div>
        <div className="cell">
          {store.overall_rating ? `${store.overall_rating} / 5` : 'No ratings yet'}
        </div>
        <div className="cell">
          {userRating ? `${userRating} ⭐` : 'Not rated'}
        </div>
        <div className="cell">
          <button
            className="rate-btn"
            onClick={() => setShowRatingForm(!showRatingForm)}
          >
            {userRating ? 'Modify Rating' : 'Rate Store'}
          </button>
        </div>
      </div>
      {showRatingForm && (
        <RatingComponent
          onSubmit={handleRatingSubmit}
          currentRating={userRating}
          loading={loading}
          onCancel={() => setShowRatingForm(false)}
        />
      )}
    </>
  );
};

const PasswordForm = ({ setShowPasswordForm }) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMessage('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      // TODO: Implement password update API call
      setMessage('Password updated successfully');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setShowPasswordForm(false), 2000);
    } catch (error) {
      setMessage('Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <h3>Change Password</h3>
        <form onSubmit={handleSubmit}>
          <input
            type="password"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Updating...' : 'Update Password'}
          </button>
          <button
            type="button"
            onClick={() => setShowPasswordForm(false)}
          >
            Cancel
          </button>
        </form>
        {message && <p className={message.includes('success') ? 'success' : 'error'}>{message}</p>}
      </div>
    </div>
  );
};

export default Stores;
