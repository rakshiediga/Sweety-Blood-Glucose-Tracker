import React from 'react';

const SLOT_LABELS = {
  morning_fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

function getGlucoseClass(value) {
  if (value < 70) return 'glucose-low';
  if (value <= 180) return 'glucose-normal';
  return 'glucose-high';
}

export default function ReadingsList({ readings, onEdit, onDelete }) {
  if (readings.length === 0) {
    return (
      <div className="empty-state">
        <p>No readings yet. Add your first glucose reading!</p>
      </div>
    );
  }

  const grouped = readings.reduce((acc, r) => {
    const date = r.date?.split('T')[0] || r.date;
    if (!acc[date]) acc[date] = [];
    acc[date].push(r);
    return acc;
  }, {});

  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  return (
    <div className="readings-list">
      {sortedDates.map((date) => (
        <div key={date} className="date-group">
          <h3 className="date-heading">
            {new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </h3>
          <div className="readings-cards">
            {grouped[date].map((r) => (
              <div key={r.id} className="reading-card">
                <div className="reading-slot">{SLOT_LABELS[r.time_slot] || r.time_slot}</div>
                <div className={`reading-value ${getGlucoseClass(r.glucose_value)}`}>
                  {r.glucose_value} <span className="unit">mg/dL</span>
                </div>
                <div className="reading-actions">
                  <button className="btn btn-sm btn-outline" onClick={() => onEdit(r)}>
                    Edit
                  </button>
                  <button className="btn btn-sm btn-danger" onClick={() => onDelete(r.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
