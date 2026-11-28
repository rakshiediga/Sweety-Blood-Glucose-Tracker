require('dotenv').config();
const bcrypt = require('bcrypt');
const pool = require('../src/config/db');

async function seed() {
  console.log('Seeding database...');

  try {
    const passwordHash = await bcrypt.hash('password123', 10);

    const userResult = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
       RETURNING id, name, email`,
      ['Sweety Demo', 'demo@sweety.com', passwordHash]
    );
    const user = userResult.rows[0];
    console.log(`Demo user: ${user.email} (password: password123)`);

    await pool.query('DELETE FROM readings WHERE user_id = $1', [user.id]);

    const today = new Date();
    const slots = ['morning_fasting', 'after_breakfast', 'after_lunch', 'after_dinner'];
    const sampleValues = {
      morning_fasting: [95, 102, 88, 110, 99, 105, 92, 108, 97, 103],
      after_breakfast: [145, 162, 138, 175, 150, 155, 142, 170, 148, 158],
      after_lunch: [130, 148, 125, 160, 135, 140, 128, 155, 132, 145],
      after_dinner: [120, 135, 118, 148, 125, 130, 115, 142, 122, 132],
    };

    for (let i = 9; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const numSlots = i === 0 ? 2 : slots.length;

      for (let j = 0; j < numSlots; j++) {
        const slot = slots[j];
        const value = sampleValues[slot][i];
        await pool.query(
          'INSERT INTO readings (user_id, date, time_slot, glucose_value) VALUES ($1, $2, $3, $4)',
          [user.id, dateStr, slot, value]
        );
      }
    }

    console.log('Seed complete! Sample readings added for the past 10 days.');
  } catch (err) {
    console.error('Seed error:', err);
  } finally {
    await pool.end();
  }
}

seed();
