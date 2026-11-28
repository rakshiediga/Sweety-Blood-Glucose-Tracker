import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import ReadingForm from '../components/ReadingForm';
import ReadingsList from '../components/ReadingsList';

export default function Dashboard() {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const LIMIT = 20;

  const fetchReadings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/api/readings?page=${page}&limit=${LIMIT}`);
      setReadings(res.data.readings);
      setPagination(res.data.pagination);
    } catch (err) {
      setError('Failed to load readings.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchReadings();
  }, [fetchReadings]);

  const handleEdit = (reading) => {
    setEditingReading(reading);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this reading?')) return;
    try {
      await api.delete(`/api/readings/${id}`);
      fetchReadings();
    } catch (err) {
      setError('Failed to delete reading.');
    }
  };

  const handleFormSave = () => {
    setShowForm(false);
    setEditingReading(null);
    fetchReadings();
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingReading(null);
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>My Readings</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          + Add Reading
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading">Loading readings...</div>
      ) : (
        <>
          <ReadingsList
            readings={readings}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />

          {pagination && pagination.pages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-outline btn-sm"
                onClick={() => setPage((p) => p - 1)}
                disabled={page <= 1}
              >
                Previous
              </button>
              <span>
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= pagination.pages}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {showForm && (
        <ReadingForm
          reading={editingReading}
          onSave={handleFormSave}
          onCancel={handleFormCancel}
        />
      )}
    </div>
  );
}
