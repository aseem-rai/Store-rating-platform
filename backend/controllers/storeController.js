const pool = require('../db');
const { validationResult } = require('express-validator');

// Get all stores with ratings
exports.getAllStores = async (req, res) => {
  try {
    const { skip = 0, take = 10, search, sortBy = 'name', order = 'ASC' } = req.query;
    const offset = parseInt(skip) || 0;
    const limit = parseInt(take) || 10;

    let query = `
      SELECT s.id, s.name, s.email, s.address, 
             ROUND(AVG(COALESCE(r.rating, 0))::numeric, 2) as overall_rating,
             COUNT(r.id) as total_ratings
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
    `;

    const params = [];
    let paramCount = 1;

    if (search) {
      query += ` WHERE (s.name ILIKE $${paramCount} OR s.address ILIKE $${paramCount})`;
      params.push(`%${search}%`);
      paramCount++;
    }

    query += ` GROUP BY s.id`;

    const validSortFields = ['name', 'email', 'address', 'overall_rating'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'name';
    const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    query += ` ORDER BY s.${sortField} ${sortOrder}`;

    query += ` LIMIT ${limit} OFFSET ${offset}`;

    const result = await pool.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM stores';
    if (search) {
      countQuery += ` WHERE (name ILIKE $1 OR address ILIKE $1)`;
    }
    const countResult = await pool.query(countQuery, search ? [`%${search}%`] : []);
    const total = parseInt(countResult.rows[0].count);

    res.json({ stores: result.rows, total });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get store by ID with ratings
exports.getStoreById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT s.id, s.name, s.email, s.address, 
              ROUND(AVG(COALESCE(r.rating, 0))::numeric, 2) as overall_rating,
              COUNT(r.id) as total_ratings
       FROM stores s
       LEFT JOIN ratings r ON s.id = r.store_id
       WHERE s.id = $1
       GROUP BY s.id`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Store not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get user's rating for a store
exports.getUserRatingForStore = async (req, res) => {
  try {
    const { storeId } = req.params;
    const userId = req.user.id;

    const result = await pool.query(
      'SELECT id, rating, created_at FROM ratings WHERE user_id = $1 AND store_id = $2',
      [userId, storeId]
    );

    if (result.rows.length === 0) {
      return res.json({ rating: null });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get stores owned by current store owner
exports.getOwnerStores = async (req, res) => {
  try {
    const { skip = 0, take = 10, sortBy = 'name', order = 'ASC' } = req.query;
    const ownerId = req.user.id;
    const offset = parseInt(skip) || 0;
    const limit = parseInt(take) || 10;

    let query = `
      SELECT s.id, s.name, s.email, s.address,
             ROUND(AVG(COALESCE(r.rating, 0))::numeric, 2) as overall_rating,
             COUNT(r.id) as total_ratings
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE s.owner_id = $1
    `;

    const params = [ownerId];
    let paramCount = 2;

    query += ` GROUP BY s.id`;

    const validSortFields = ['name', 'email', 'address', 'overall_rating'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'name';
    const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    query += ` ORDER BY s.${sortField} ${sortOrder}`;

    query += ` LIMIT ${limit} OFFSET ${offset}`;

    const result = await pool.query(query, params);

    // Get total count
    const countResult = await pool.query(
      'SELECT COUNT(*) FROM stores WHERE owner_id = $1',
      [ownerId]
    );
    const total = parseInt(countResult.rows[0].count);

    res.json({ stores: result.rows, total });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get ratings for store owner's stores
exports.getOwnerRatings = async (req, res) => {
  try {
    const { skip = 0, take = 10, storeId, sortBy = 'created_at', order = 'DESC' } = req.query;
    const ownerId = req.user.id;
    const offset = parseInt(skip) || 0;
    const limit = parseInt(take) || 10;

    let query = `
      SELECT r.id, r.rating, r.created_at, u.name as user_name, u.email as user_email, s.name as store_name
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      JOIN stores s ON r.store_id = s.id
      WHERE s.owner_id = $1
    `;

    const params = [ownerId];
    let paramCount = 2;

    // Optional filter by specific store
    if (storeId) {
      query += ` AND r.store_id = $${paramCount}`;
      params.push(storeId);
      paramCount++;
    }

    const validSortFields = ['rating', 'created_at', 'user_name', 'store_name'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'created_at';
    const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    query += ` ORDER BY r.${sortField} ${sortOrder}`;

    query += ` LIMIT ${limit} OFFSET ${offset}`;

    const result = await pool.query(query, params);

    // Get total count
    let countQuery = `
      SELECT COUNT(*) FROM ratings r
      JOIN stores s ON r.store_id = s.id
      WHERE s.owner_id = $1
    `;
    const countParams = [ownerId];
    
    if (storeId) {
      countQuery += ` AND r.store_id = $2`;
      countParams.push(storeId);
    }

    const countResult = await pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count);

    res.json({ ratings: result.rows, total });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
