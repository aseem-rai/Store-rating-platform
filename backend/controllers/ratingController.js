const pool = require('../db');
const { validationResult } = require('express-validator');

// Submit or update rating
exports.submitRating = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { storeId } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    // Check if store exists
    const storeExists = await pool.query(
      'SELECT id FROM stores WHERE id = $1',
      [storeId]
    );

    if (storeExists.rows.length === 0) {
      return res.status(404).json({ error: 'Store not found' });
    }

    // Check if rating already exists
    const existingRating = await pool.query(
      'SELECT id FROM ratings WHERE user_id = $1 AND store_id = $2',
      [userId, storeId]
    );

    let result;
    if (existingRating.rows.length > 0) {
      // Update rating
      result = await pool.query(
        'UPDATE ratings SET rating = $1, updated_at = NOW() WHERE user_id = $2 AND store_id = $3 RETURNING *',
        [rating, userId, storeId]
      );
    } else {
      // Create new rating
      result = await pool.query(
        'INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3) RETURNING *',
        [userId, storeId, rating]
      );
    }

    res.status(201).json({
      message: 'Rating submitted successfully',
      rating: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete rating
exports.deleteRating = async (req, res) => {
  try {
    const { ratingId } = req.params;
    const userId = req.user.id;

    // Verify rating belongs to user
    const ratingExists = await pool.query(
      'SELECT id FROM ratings WHERE id = $1 AND user_id = $2',
      [ratingId, userId]
    );

    if (ratingExists.rows.length === 0) {
      return res.status(404).json({ error: 'Rating not found' });
    }

    await pool.query('DELETE FROM ratings WHERE id = $1', [ratingId]);

    res.json({ message: 'Rating deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
