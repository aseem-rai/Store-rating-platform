import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../api';
import '../styles/AdminDashboard.css';

export const AdminDashboard = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [activeTab, setActiveTab] = useState('stats');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [activeTab]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'stats') {
        const response = await adminAPI.getDashboardStats();
        setStats(response.data);
      } else if (activeTab === 'users') {
        const response = await adminAPI.getAllUsers();
        setUsers(response.data.users);
      } else if (activeTab === 'stores') {
        const response = await adminAPI.getAllStores();
        setStores(response.data.stores);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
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
    <div className="admin-dashboard">
      <nav className="navbar navbar-admin">
        <div className="nav-brand">
          🔑 Admin Dashboard
          <span className="role-badge admin-badge">ADMINISTRATOR</span>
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
          className={`tab ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          Statistics
        </button>
        <button
          className={`tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Users
        </button>
        <button
          className={`tab ${activeTab === 'stores' ? 'active' : ''}`}
          onClick={() => setActiveTab('stores')}
        >
          Stores
        </button>
      </div>

      <div className="tab-content">
        {loading ? (
          <div className="loading">Loading...</div>
        ) : activeTab === 'stats' ? (
          <StatsPanel stats={stats} />
        ) : activeTab === 'users' ? (
          <UsersPanel users={users} />
        ) : (
          <StoresPanel stores={stores} />
        )}
      </div>
    </div>
  );
};

const StatsPanel = ({ stats }) => {
  return (
    <div className="stats-grid">
      <div className="stat-card">
        <h3>Total Users</h3>
        <p className="stat-value">{stats?.totalUsers || 0}</p>
      </div>
      <div className="stat-card">
        <h3>Total Stores</h3>
        <p className="stat-value">{stats?.totalStores || 0}</p>
      </div>
      <div className="stat-card">
        <h3>Total Ratings</h3>
        <p className="stat-value">{stats?.totalRatings || 0}</p>
      </div>
    </div>
  );
};

const UsersPanel = ({ users }) => {
  return (
    <div className="list-container">
      <h2>Users</h2>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Address</th>
            <th>Role</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 ? (
            <tr>
              <td colSpan="4" className="no-data">
                No users found
              </td>
            </tr>
          ) : (
            users.map((user) => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.address}</td>
                <td>
                  <span className={`role-badge ${user.role}`}>{user.role}</span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

const StoresPanel = ({ stores }) => {
  return (
    <div className="list-container">
      <h2>Stores</h2>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Address</th>
            <th>Rating</th>
          </tr>
        </thead>
        <tbody>
          {stores.length === 0 ? (
            <tr>
              <td colSpan="4" className="no-data">
                No stores found
              </td>
            </tr>
          ) : (
            stores.map((store) => (
              <tr key={store.id}>
                <td>{store.name}</td>
                <td>{store.email}</td>
                <td>{store.address}</td>
                <td>{store.rating ? `${store.rating}/5` : 'N/A'}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default AdminDashboard;
