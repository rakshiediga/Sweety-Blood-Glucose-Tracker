import React, { useState } from 'react';
import api from '../services/api';

const TIME_SLOT_LABELS = {
  morning_fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

const TIME_SLOTS = Object.keys(TIME_SLOT_LABELS);

const today = () => new Date().toISOString().split('T')[0];

export default function ReadingForm({ reading, onSave, onCancel }) {
  const [form, setForm] = useState({
    date: reading?.date?.split('T')[0] || today(),
    time_slot: reading?.time_slot || 'morning_fasting',
    glucose_value: reading?.glucose_value || '',
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    setError('');
  };

  const validate = () => {
    const errs = {};
    if (!form.glucose_value) {
      errs.glucose_value = 'Please enter a glucose value.';
    } else {
      const val = parseInt(form.glucose_value, 10);
      if (isNaN(val) || val < 40 || val > 600) {
        errs.glucose_value = 'Value must be between 40 and 600 mg/dl.';
      }
    }
    if (!form.date) errs.date = 'Date is required.';
    if (!form.time_slot) errs.time_slot = 'Time slot is required.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setSaving(true);
    setError('');
    try {
      const payload = { ...form, glucose_value: parseInt(form.glucose_value, 10) };
      if (reading?.id) {
        await api.put(`/api/readings/${reading.id}`, payload);
      } else {
        await api.post('/api/readings', payload);
      }
      onSave();
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.errors?.[0]?.msg ||
        'Failed to save reading.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{reading?.id ? 'Edit Reading' : 'Add Reading'}</h2>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="date">Date</label>
            <input
              type="date"
              id="date"
              name="date"
              value={form.date}
              max={today()}
              onChange={handleChange}
              className={fieldErrors.date ? 'input-error' : ''}
            />
            {fieldErrors.date && <span className="field-error">{fieldErrors.date}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="time_slot">Time Slot</label>
            <select
              id="time_slot"
              name="time_slot"
              value={form.time_slot}
              onChange={handleChange}
              className={fieldErrors.time_slot ? 'input-error' : ''}
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {TIME_SLOT_LABELS[slot]}
                </option>
              ))}
            </select>
            {fieldErrors.time_slot && <span className="field-error">{fieldErrors.time_slot}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="glucose_value">Glucose Value (mg/dL)</label>
            <input
              type="number"
              id="glucose_value"
              name="glucose_value"
              value={form.glucose_value}
              onChange={handleChange}
              placeholder="e.g. 95"
              min="40"
              max="600"
              className={fieldErrors.glucose_value ? 'input-error' : ''}
            />
            {fieldErrors.glucose_value && (
              <span className="field-error">{fieldErrors.glucose_value}</span>
            )}
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-outline" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : reading?.id ? 'Update' : 'Add Reading'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
