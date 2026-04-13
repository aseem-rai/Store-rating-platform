const pool = require('../db');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');

// Admin Dashboard - Get Statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const [usersCount, storesCount, ratingsCount] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM users WHERE role = $1', ['user']),
      pool.query('SELECT COUNT(*) FROM stores'),
      pool.query('SELECT COUNT(*) FROM ratings')
    ]);

    res.json({
      totalUsers: parseInt(usersCount.rows[0].count),
      totalStores: parseInt(storesCount.rows[0].count),
      totalRatings: parseInt(ratingsCount.rows[0].count)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create new user
exports.createUser = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, address, password, role } = req.body;

    // Check if user exists
    const userExists = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (userExists.rows.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      'INSERT INTO users (name, email, address, password, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, address, role',
      [name, email, address, hashedPassword, role]
    );

    res.status(201).json({
      message: 'User created successfully',
      user: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get all users
exports.getAllUsers = async (req, res) => {
  try {
    const { skip = 0, take = 10, search, sortBy = 'name', order = 'ASC', role } = req.query;
    const offset = parseInt(skip) || 0;
    const limit = parseInt(take) || 10;

    let query = 'SELECT id, name, email, address, role FROM users WHERE 1=1';
    const params = [];
    let paramCount = 1;

    if (role) {
      query += ` AND role = $${paramCount}`;
      params.push(role);
      paramCount++;
    }

    if (search) {
      query += ` AND (name ILIKE $${paramCount} OR email ILIKE $${paramCount} OR address ILIKE $${paramCount})`;
      params.push(`%${search}%`);
      paramCount++;
    }

    const validSortFields = ['name', 'email', 'address', 'role'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'name';
    const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    query += ` ORDER BY ${sortField} ${sortOrder}`;

    query += ` LIMIT ${limit} OFFSET ${offset}`;

    const result = await pool.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM users WHERE 1=1';
    const countParams = [];
    if (role) {
      countQuery += ' AND role = $1';
      countParams.push(role);
    }
    if (search && role) {
      countQuery += ` AND (name ILIKE $2 OR email ILIKE $2 OR address ILIKE $2)`;
      countParams.push(`%${search}%`);
    } else if (search) {
      countQuery += ` AND (name ILIKE $1 OR email ILIKE $1 OR address ILIKE $1)`;
      countParams.push(`%${search}%`);
    }

    const countResult = await pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count);

    res.json({ users: result.rows, total });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get all stores
exports.getAllStores = async (req, res) => {
  try {
    const { skip = 0, take = 10, search, sortBy = 'name', order = 'ASC' } = req.query;
    const offset = parseInt(skip) || 0;
    const limit = parseInt(take) || 10;

    let query = `
      SELECT s.id, s.name, s.email, s.address,
             ROUND(AVG(COALESCE(r.rating, 0))::numeric, 2) as rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
    `;
    const params = [];
    let paramCount = 1;

    if (search) {
      query += ` WHERE (s.name ILIKE $${paramCount} OR s.email ILIKE $${paramCount} OR s.address ILIKE $${paramCount})`;
      params.push(`%${search}%`);
      paramCount++;
    }

    query += ` GROUP BY s.id`;

    const validSortFields = ['name', 'email', 'address', 'rating'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'name';
    const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    query += ` ORDER BY s.${sortField} ${sortOrder}`;

    query += ` LIMIT ${limit} OFFSET ${offset}`;

    const result = await pool.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM stores';
    if (search) {
      countQuery += ` WHERE (name ILIKE $1 OR email ILIKE $1 OR address ILIKE $1)`;
    }
    const countResult = await pool.query(countQuery, search ? [`%${search}%`] : []);
    const total = parseInt(countResult.rows[0].count);

    res.json({ stores: result.rows, total });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create store
exports.createStore = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, address } = req.body;

    // Check if store exists
    const storeExists = await pool.query(
      'SELECT id FROM stores WHERE email = $1',
      [email]
    );

    if (storeExists.rows.length > 0) {
      return res.status(400).json({ error: 'Store already exists' });
    }

    const result = await pool.query(
      'INSERT INTO stores (name, email, address) VALUES ($1, $2, $3) RETURNING *',
      [name, email, address]
    );

    res.status(201).json({
      message: 'Store created successfully',
      store: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
