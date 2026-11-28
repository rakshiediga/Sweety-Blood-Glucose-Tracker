const pool = require('../config/db');

function calcStats(rows) {
  if (rows.length === 0) return null;
  const values = rows.map((r) => r.glucose_value);
  return {
    highest: Math.max(...values),
    lowest: Math.min(...values),
    average: parseFloat((values.reduce((a, b) => a + b, 0) / values.length).toFixed(1)),
    count: values.length,
  };
}

exports.daily = async (req, res) => {
  const userId = req.user.userId;
  const { date } = req.query;

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'Please provide a valid date (YYYY-MM-DD).' });
  }

  try {
    const result = await pool.query(
      `SELECT * FROM readings WHERE user_id = $1 AND date = $2
       ORDER BY CASE time_slot
         WHEN 'morning_fasting' THEN 1
         WHEN 'after_breakfast' THEN 2
         WHEN 'after_lunch' THEN 3
         WHEN 'after_dinner' THEN 4
       END`,
      [userId, date]
    );

    const stats = calcStats(result.rows);
    res.json({ date, readings: result.rows, stats });
  } catch (err) {
    console.error('Daily report error:', err);
    res.status(500).json({ error: 'Server error generating report.' });
  }
};

exports.monthToDate = async (req, res) => {
  const userId = req.user.userId;
  const { date } = req.query;

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'Please provide a valid date (YYYY-MM-DD).' });
  }

  try {
    const [year, month] = date.split('-');
    const startDate = `${year}-${month}-01`;

    const result = await pool.query(
      'SELECT * FROM readings WHERE user_id = $1 AND date >= $2 AND date <= $3 ORDER BY date, time_slot',
      [userId, startDate, date]
    );

    const stats = calcStats(result.rows);
    res.json({ startDate, endDate: date, readings: result.rows, stats });
  } catch (err) {
    console.error('Month-to-date report error:', err);
    res.status(500).json({ error: 'Server error generating report.' });
  }
};

exports.monthly = async (req, res) => {
  const userId = req.user.userId;
  const { date } = req.query;

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'Please provide a valid date (YYYY-MM-DD).' });
  }

  try {
    const d = new Date(date + 'T00:00:00');
    const prevMonth = new Date(d.getFullYear(), d.getMonth() - 1, 1);
    const lastDayPrevMonth = new Date(d.getFullYear(), d.getMonth(), 0);

    const startDate = prevMonth.toISOString().split('T')[0];
    const endDate = lastDayPrevMonth.toISOString().split('T')[0];

    const result = await pool.query(
      'SELECT * FROM readings WHERE user_id = $1 AND date >= $2 AND date <= $3 ORDER BY date, time_slot',
      [userId, startDate, endDate]
    );

    const stats = calcStats(result.rows);
    res.json({ startDate, endDate, readings: result.rows, stats });
  } catch (err) {
    console.error('Monthly report error:', err);
    res.status(500).json({ error: 'Server error generating report.' });
  }
};
