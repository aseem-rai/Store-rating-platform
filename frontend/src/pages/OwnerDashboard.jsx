import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { storesAPI } from '../api';
import '../styles/OwnerDashboard.css';

export const OwnerDashboard = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [stores, setStores] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [activeTab, setActiveTab] = useState('stores');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOwnerData();
  }, [activeTab]);

  const fetchOwnerData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'stores') {
        // Fetch only stores owned by this user
        const storesResponse = await storesAPI.getOwnerStores({ take: 100 });
        setStores(storesResponse.data.stores);
      } else if (activeTab === 'ratings') {
        // Fetch ratings for owner's stores
        const ratingsResponse = await storesAPI.getOwnerRatings({ take: 100 });
        setRatings(ratingsResponse.data.ratings);
      }
    } catch (error) {
      console.error('Error fetching owner data:', error);
      alert('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="owner-dashboard">
      <nav className="navbar navbar-owner">
        <div className="nav-brand">
          🏪 Store Owner Dashboard
          <span className="role-badge owner-badge">STORE OWNER</span>
        </div>
        <div className="nav-actions">
          <span className="user-info">{user.name}</span>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </nav>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'stores' ? 'active' : ''}`}
          onClick={() => setActiveTab('stores')}
        >
          Your Stores
        </button>
        <button
          className={`tab ${activeTab === 'ratings' ? 'active' : ''}`}
          onClick={() => setActiveTab('ratings')}
        >
          Ratings Received
        </button>
      </div>

      <div className="tab-content">
        {loading ? (
          <div className="loading">Loading...</div>
        ) : activeTab === 'stores' ? (
          <StoresPanel stores={stores} />
        ) : (
          <RatingsPanel ratings={ratings} />
        )}
      </div>
    </div>
  );
};

const StoresPanel = ({ stores }) => {
  return stores.length === 0 ? (
    <div className="no-data">No stores found</div>
  ) : (
    <div className="stores-grid">
      {stores.map((store) => (
        <div key={store.id} className="store-card">
          <h3>{store.name}</h3>
          <p>
            <strong>Email:</strong> {store.email}
          </p>
          <p>
            <strong>Address:</strong> {store.address}
          </p>
          <div className="rating-section">
            <h4>Average Rating</h4>
            <p className="rating-display">
              {store.overall_rating && store.overall_rating > 0
                ? `${store.overall_rating} / 5 ⭐`
                : 'No ratings yet'}
            </p>
            <p className="rating-count">
              {store.total_ratings} ratings submitted
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

const RatingsPanel = ({ ratings }) => {
  return ratings.length === 0 ? (
    <div className="no-data">No ratings received yet</div>
  ) : (
    <div className="ratings-table-container">
      <table className="ratings-table">
        <thead>
          <tr>
            <th>Store Name</th>
            <th>User Name</th>
            <th>User Email</th>
            <th>Rating</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {ratings.map((rating) => (
            <tr key={rating.id}>
              <td>{rating.store_name}</td>
              <td>{rating.user_name}</td>
              <td>{rating.user_email}</td>
              <td className="rating-cell">
                <span className="rating-badge">{rating.rating} ⭐</span>
              </td>
              <td>{new Date(rating.created_at).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default OwnerDashboard;
