import React, { useState, useEffect } from 'react';
import { useStore } from '../store/index';
import api from '../utils/api';
import Layout from '../components/Layout';
import { Modal } from '../components/Modal';
import { Form } from '../components/Form';
import { Table } from '../components/Table';

export default function ProjectsPage() {
  const { user, projects, setProjects, addProject, removeProject, setLoading, loading } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const response = await api.get('/projects');
      setProjects(response.data.data);
    } catch (error) {
      console.error('Failed to fetch projects', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!user?.is_premium && projects.filter((p) => p.status === 'ACTIVE').length >= 3) {
        alert('Premium required: Maximum 3 active projects');
        return;
      }

      const response = await api.post('/projects', formData);
      addProject(response.data.data);
      setFormData({ name: '', description: '' });
      setShowModal(false);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to add project');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setLoading(true);

    try {
      await api.delete(`/projects/${deleteId}`);
      removeProject(deleteId);
      setDeleteId(null);
    } catch (error) {
      console.error('Failed to delete project', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="card">
        <div className="card-header">
          <h2>Projects Management</h2>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            + New Project
          </button>
        </div>

        {loading && projects.length === 0 ? (
          <div className="loading">Loading...</div>
        ) : (
          <Table
            columns={[
              { key: 'name', label: 'Name' },
              { key: 'description', label: 'Description' },
              { key: 'status', label: 'Status' },
            ]}
            data={projects}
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
        title="New Project"
        onClose={() => setShowModal(false)}
        onConfirm={handleSubmit}
        confirmText="Create"
        isLoading={loading}
      >
        <Form
          fields={[
            {
              name: 'name',
              label: 'Project Name',
              value: formData.name,
              onChange: handleChange,
              required: true,
            },
            {
              name: 'description',
              label: 'Description',
              type: 'textarea',
              value: formData.description,
              onChange: handleChange,
            },
          ]}
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit(e);
          }}
          submitText="Create"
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
        <p>Are you sure you want to delete this project?</p>
      </Modal>
    </Layout>
  );
}
