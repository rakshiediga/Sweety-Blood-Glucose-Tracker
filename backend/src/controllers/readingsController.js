const { validationResult } = require('express-validator');
const pool = require('../config/db');

const SLOT_LABELS = {
  morning_fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

exports.getAll = async (req, res) => {
  const userId = req.user.userId;
  const { page, limit } = req.query;

  try {
    if (page && limit) {
      const pageNum = Math.max(1, parseInt(page, 10));
      const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
      const offset = (pageNum - 1) * limitNum;

      const countResult = await pool.query('SELECT COUNT(*) FROM readings WHERE user_id = $1', [userId]);
      const total = parseInt(countResult.rows[0].count, 10);

      const result = await pool.query(
        'SELECT * FROM readings WHERE user_id = $1 ORDER BY date DESC, time_slot ASC LIMIT $2 OFFSET $3',
        [userId, limitNum, offset]
      );

      return res.json({
        readings: result.rows,
        pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
      });
    }

    const result = await pool.query(
      'SELECT * FROM readings WHERE user_id = $1 ORDER BY date DESC, time_slot ASC',
      [userId]
    );
    res.json({ readings: result.rows });
  } catch (err) {
    console.error('Get readings error:', err);
    res.status(500).json({ error: 'Server error fetching readings.' });
  }
};

exports.create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const userId = req.user.userId;
  const { date, time_slot, glucose_value } = req.body;

  try {
    // Date cannot be in the future
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    const readingDate = new Date(date + 'T00:00:00');
    if (readingDate > today) {
      return res.status(400).json({ error: 'Date cannot be in the future.' });
    }

    // Check max 4 readings per day
    const countResult = await pool.query(
      'SELECT COUNT(*) FROM readings WHERE user_id = $1 AND date = $2',
      [userId, date]
    );
    if (parseInt(countResult.rows[0].count, 10) >= 4) {
      return res.status(400).json({ error: 'You can add only 4 readings per day.' });
    }

    // Check duplicate slot
    const slotResult = await pool.query(
      'SELECT id FROM readings WHERE user_id = $1 AND date = $2 AND time_slot = $3',
      [userId, date, time_slot]
    );
    if (slotResult.rows.length > 0) {
      return res.status(400).json({
        error: `You already have a ${SLOT_LABELS[time_slot]} reading for this date.`,
      });
    }

    const result = await pool.query(
      'INSERT INTO readings (user_id, date, time_slot, glucose_value) VALUES ($1, $2, $3, $4) RETURNING *',
      [userId, date, time_slot, glucose_value]
    );

    res.status(201).json({ reading: result.rows[0] });
  } catch (err) {
    console.error('Create reading error:', err);
    res.status(500).json({ error: 'Server error creating reading.' });
  }
};

exports.update = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const userId = req.user.userId;
  const { id } = req.params;
  const { date, time_slot, glucose_value } = req.body;

  try {
    // Check ownership
    const existing = await pool.query('SELECT * FROM readings WHERE id = $1 AND user_id = $2', [id, userId]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Reading not found.' });
    }

    // Date cannot be in the future
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    const readingDate = new Date(date + 'T00:00:00');
    if (readingDate > today) {
      return res.status(400).json({ error: 'Date cannot be in the future.' });
    }

    // Check duplicate slot (excluding current reading)
    const slotResult = await pool.query(
      'SELECT id FROM readings WHERE user_id = $1 AND date = $2 AND time_slot = $3 AND id != $4',
      [userId, date, time_slot, id]
    );
    if (slotResult.rows.length > 0) {
      return res.status(400).json({
        error: `You already have a ${SLOT_LABELS[time_slot]} reading for this date.`,
      });
    }

    const result = await pool.query(
      'UPDATE readings SET date = $1, time_slot = $2, glucose_value = $3 WHERE id = $4 AND user_id = $5 RETURNING *',
      [date, time_slot, glucose_value, id, userId]
    );

    res.json({ reading: result.rows[0] });
  } catch (err) {
    console.error('Update reading error:', err);
    res.status(500).json({ error: 'Server error updating reading.' });
  }
};

exports.remove = async (req, res) => {
  const userId = req.user.userId;
  const { id } = req.params;

  try {
    const result = await pool.query(
      'DELETE FROM readings WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reading not found.' });
    }
    res.json({ message: 'Reading deleted successfully.' });
  } catch (err) {
    console.error('Delete reading error:', err);
    res.status(500).json({ error: 'Server error deleting reading.' });
  }
};
