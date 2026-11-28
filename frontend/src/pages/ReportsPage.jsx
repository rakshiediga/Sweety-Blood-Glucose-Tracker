import React, { useState } from 'react';
import api from '../services/api';

const SLOT_LABELS = {
  morning_fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

function StatsCard({ stats }) {
  if (!stats) return null;
  return (
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-label">Highest</div>
        <div className="stat-value">{stats.highest} <span className="unit">mg/dL</span></div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Lowest</div>
        <div className="stat-value">{stats.lowest} <span className="unit">mg/dL</span></div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Average</div>
        <div className="stat-value">{stats.average} <span className="unit">mg/dL</span></div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Readings</div>
        <div className="stat-value">{stats.count}</div>
      </div>
    </div>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function ReportsPage() {
  const today = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [reportType, setReportType] = useState('daily');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchReport = async () => {
    setLoading(true);
    setError('');
    setReport(null);
    try {
      const endpoint =
        reportType === 'daily'
          ? '/api/reports/daily'
          : reportType === 'mtd'
          ? '/api/reports/month-to-date'
          : '/api/reports/monthly';

      const res = await api.get(`${endpoint}?date=${selectedDate}`);
      setReport(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load report.');
    } finally {
      setLoading(false);
    }
  };

  const getDateRangeLabel = () => {
    if (!report) return '';
    if (reportType === 'daily') return formatDate(report.date);
    return `${formatDate(report.startDate)} – ${formatDate(report.endDate)}`;
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Reports</h1>
      </div>

      <div className="report-controls">
        <div className="form-group">
          <label>Report Type</label>
          <div className="radio-group">
            {[
              { value: 'daily', label: 'Daily' },
              { value: 'mtd', label: 'Month-to-date' },
              { value: 'monthly', label: 'Previous Month' },
            ].map((opt) => (
              <label key={opt.value} className="radio-label">
                <input
                  type="radio"
                  name="reportType"
                  value={opt.value}
                  checked={reportType === opt.value}
                  onChange={(e) => setReportType(e.target.value)}
                />
                {opt.label}
              </label>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="report-date">
            {reportType === 'monthly' ? 'Any date in target month' : 'Date'}
          </label>
          <input
            type="date"
            id="report-date"
            value={selectedDate}
            max={today}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>

        <button className="btn btn-primary" onClick={fetchReport} disabled={loading}>
          {loading ? 'Loading...' : 'Generate Report'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {report && (
        <div className="report-results">
          <h2 className="report-title">
            {reportType === 'daily'
              ? 'Daily Report'
              : reportType === 'mtd'
              ? 'Month-to-date Report'
              : 'Monthly Report'}
          </h2>
          <p className="report-range">{getDateRangeLabel()}</p>

          {report.stats ? (
            <>
              <StatsCard stats={report.stats} />

              {reportType === 'daily' && report.readings.length > 0 && (
                <div className="daily-readings-table">
                  <h3>Readings</h3>
                  <table>
                    <thead>
                      <tr>
                        <th>Time Slot</th>
                        <th>Glucose (mg/dL)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.readings.map((r) => (
                        <tr key={r.id}>
                          <td>{SLOT_LABELS[r.time_slot] || r.time_slot}</td>
                          <td>{r.glucose_value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <p>No readings found for this period.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
