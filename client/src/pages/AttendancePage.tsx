import React, { useState, useEffect } from 'react';
import { useStore } from '../store/index';
import api from '../utils/api';
import Layout from '../components/Layout';
import { Modal } from '../components/Modal';
import { Form } from '../components/Form';
import { Table } from '../components/Table';

export default function AttendancePage() {
  const { personnel, attendance, setAttendance, addAttendance, removeAttendance, setLoading, loading } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [month, setMonth] = useState(new Date().toISOString().split('T')[0].substring(0, 7));
  const [formData, setFormData] = useState({
    personnelId: '',
    attendanceDate: '',
    attendanceType: 'FULL',
    overtimeHours: '0',
  });

  useEffect(() => {
    fetchAttendance();
  }, [month]);

  const fetchAttendance = async () => {
    if (!personnel.length) return;
    setLoading(true);

    try {
      const [year, monthNum] = month.split('-');
      const response = await api.get(`/attendance/${personnel[0].id}/${year}-${monthNum}-01`);
      setAttendance(response.data.data);
    } catch (error) {
      console.error('Failed to fetch attendance', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post('/attendance', {
        ...formData,
        personnelId: parseInt(formData.personnelId),
        overtimeHours: parseFloat(formData.overtimeHours),
      });
      addAttendance(response.data.data);
      setFormData({
        personnelId: '',
        attendanceDate: '',
        attendanceType: 'FULL',
        overtimeHours: '0',
      });
      setShowModal(false);
    } catch (error) {
      console.error('Failed to add attendance', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setLoading(true);

    try {
      await api.delete(`/attendance/${deleteId}`);
      removeAttendance(deleteId);
      setDeleteId(null);
    } catch (error) {
      console.error('Failed to delete attendance', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="card">
        <div className="card-header">
          <h2>Attendance Management</h2>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              style={{ padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db' }}
            />
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              + Record Attendance
            </button>
          </div>
        </div>

        {loading && attendance.length === 0 ? (
          <div className="loading">Loading...</div>
        ) : (
          <Table
            columns={[
              { key: 'attendance_date', label: 'Date' },
              { key: 'attendance_type', label: 'Type' },
              { key: 'overtime_hours', label: 'Overtime Hours' },
            ]}
            data={attendance}
            actions={(row) => (
              <button
                className="btn btn-secondary"
                onClick={() => setDeleteId(row.id)}
                style={{ background: '#ef4444', color: 'white' }}
              >
                Delete
              </button>
            )}
          />
        )}
      </div>

      <Modal
        isOpen={showModal}
        title="Record Attendance"
        onClose={() => setShowModal(false)}
        onConfirm={handleSubmit}
        confirmText="Record"
        isLoading={loading}
      >
        <Form
          fields={[
            {
              name: 'personnelId',
              label: 'Personnel',
              value: formData.personnelId,
              onChange: handleChange,
              required: true,
              options: personnel.map((p) => ({ value: p.id, label: p.name })),
            },
            {
              name: 'attendanceDate',
              label: 'Date',
              type: 'date',
              value: formData.attendanceDate,
              onChange: handleChange,
              required: true,
            },
            {
              name: 'attendanceType',
              label: 'Type',
              value: formData.attendanceType,
              onChange: handleChange,
              options: [
                { value: 'FULL', label: 'Full Day' },
                { value: 'HALF', label: 'Half Day' },
                { value: 'DOUBLE', label: 'Double' },
                { value: 'OVERTIME', label: 'Overtime' },
                { value: 'OFF', label: 'Off' },
              ],
            },
            {
              name: 'overtimeHours',
              label: 'Overtime Hours',
              type: 'number',
              value: formData.overtimeHours,
              onChange: handleChange,
            },
          ]}
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit(e);
          }}
          submitText="Record"
          isLoading={loading}
        />
      </Modal>

      <Modal
        isOpen={deleteId !== null}
        title="Confirm Delete"
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        confirmText="Delete"
        cancelText="Cancel"
        isLoading={loading}
      >
        <p>Are you sure you want to delete this attendance record?</p>
      </Modal>
    </Layout>
  );
}
