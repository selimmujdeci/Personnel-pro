import React, { useState, useEffect } from 'react';
import { useStore } from '../store/index';
import api from '../utils/api';
import Layout from '../components/Layout';
import { Modal } from '../components/Modal';
import { Form } from '../components/Form';
import { Table } from '../components/Table';
import { Personnel } from '../types/index';

export default function PersonnelPage() {
  const { personnel, setPersonnel, addPersonnel, removePersonnel, setLoading, loading } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    position: '',
    monthlySalary: '',
    phone: '',
    email: '',
  });

  useEffect(() => {
    fetchPersonnel();
  }, []);

  const fetchPersonnel = async () => {
    setLoading(true);
    try {
      const response = await api.get('/personnel');
      setPersonnel(response.data.data);
    } catch (error) {
      console.error('Failed to fetch personnel', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post('/personnel', {
        ...formData,
        monthlySalary: parseFloat(formData.monthlySalary),
      });
      addPersonnel(response.data.data);
      setFormData({ name: '', position: '', monthlySalary: '', phone: '', email: '' });
      setShowModal(false);
    } catch (error) {
      console.error('Failed to add personnel', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setLoading(true);

    try {
      await api.delete(`/personnel/${deleteId}`);
      removePersonnel(deleteId);
      setDeleteId(null);
    } catch (error) {
      console.error('Failed to delete personnel', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="card">
        <div className="card-header">
          <h2>Personnel Management</h2>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            + Add Personnel
          </button>
        </div>

        {loading && personnel.length === 0 ? (
          <div className="loading">Loading...</div>
        ) : (
          <Table
            columns={[
              { key: 'name', label: 'Name' },
              { key: 'position', label: 'Position' },
              { key: 'phone', label: 'Phone' },
              {
                key: 'monthly_salary',
                label: 'Salary',
                render: (value) => `₺${value.toFixed(2)}`,
              },
            ]}
            data={personnel}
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
        title="Add Personnel"
        onClose={() => setShowModal(false)}
        onConfirm={handleSubmit}
        confirmText="Add"
        isLoading={loading}
      >
        <Form
          fields={[
            {
              name: 'name',
              label: 'Name',
              value: formData.name,
              onChange: handleChange,
              required: true,
            },
            {
              name: 'position',
              label: 'Position',
              value: formData.position,
              onChange: handleChange,
              required: true,
            },
            {
              name: 'monthlySalary',
              label: 'Monthly Salary',
              type: 'number',
              value: formData.monthlySalary,
              onChange: handleChange,
              required: true,
            },
            {
              name: 'phone',
              label: 'Phone',
              value: formData.phone,
              onChange: handleChange,
            },
            {
              name: 'email',
              label: 'Email',
              type: 'email',
              value: formData.email,
              onChange: handleChange,
            },
          ]}
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit(e);
          }}
          submitText="Add"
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
        <p>Are you sure you want to delete this personnel?</p>
      </Modal>
    </Layout>
  );
}
