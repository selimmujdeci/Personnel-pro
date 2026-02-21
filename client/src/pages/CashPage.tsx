import React, { useState, useEffect } from 'react';
import { useStore } from '../store/index';
import api from '../utils/api';
import Layout from '../components/Layout';
import { Modal } from '../components/Modal';
import { Form } from '../components/Form';
import { Table } from '../components/Table';
import { CashBalance } from '../types/index';

export default function CashPage() {
  const { transactions, setTransactions, addTransaction, removeTransaction, setLoading, loading } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [balance, setBalance] = useState<CashBalance | null>(null);
  const [formData, setFormData] = useState({
    transactionType: 'INCOME',
    amount: '',
    description: '',
    transactionDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchTransactions();
    fetchBalance();
  }, []);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const response = await api.get('/cash');
      setTransactions(response.data.data);
    } catch (error) {
      console.error('Failed to fetch transactions', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBalance = async () => {
    try {
      const response = await api.get('/cash/balance');
      setBalance(response.data.data);
    } catch (error) {
      console.error('Failed to fetch balance', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post('/cash', {
        ...formData,
        amount: parseFloat(formData.amount),
      });
      addTransaction(response.data.data);
      fetchBalance();
      setFormData({
        transactionType: 'INCOME',
        amount: '',
        description: '',
        transactionDate: new Date().toISOString().split('T')[0],
      });
      setShowModal(false);
    } catch (error) {
      console.error('Failed to add transaction', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setLoading(true);

    try {
      await api.delete(`/cash/${deleteId}`);
      removeTransaction(deleteId);
      fetchBalance();
      setDeleteId(null);
    } catch (error) {
      console.error('Failed to delete transaction', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="card">
        <div className="card-header">
          <h2>Cash Management</h2>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            + Add Transaction
          </button>
        </div>

        {balance && (
          <div style={{ marginBottom: '20px', padding: '16px', background: '#f3f4f6', borderRadius: '8px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
              <div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Income</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>₺{balance.income.toFixed(2)}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Expense</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>₺{balance.expense.toFixed(2)}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Balance</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '600', color: balance.balance >= 0 ? '#16a34a' : '#dc2626' }}>
                  ₺{balance.balance.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        )}

        {loading && transactions.length === 0 ? (
          <div className="loading">Loading...</div>
        ) : (
          <Table
            columns={[
              { key: 'transaction_date', label: 'Date' },
              { key: 'transaction_type', label: 'Type' },
              {
                key: 'amount',
                label: 'Amount',
                render: (value, row) => `₺${value.toFixed(2)}`,
              },
              { key: 'description', label: 'Description' },
            ]}
            data={transactions}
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
        title="Add Transaction"
        onClose={() => setShowModal(false)}
        onConfirm={handleSubmit}
        confirmText="Add"
        isLoading={loading}
      >
        <Form
          fields={[
            {
              name: 'transactionType',
              label: 'Type',
              value: formData.transactionType,
              onChange: handleChange,
              options: [
                { value: 'INCOME', label: 'Income' },
                { value: 'EXPENSE', label: 'Expense' },
              ],
            },
            {
              name: 'amount',
              label: 'Amount',
              type: 'number',
              value: formData.amount,
              onChange: handleChange,
              required: true,
            },
            {
              name: 'description',
              label: 'Description',
              value: formData.description,
              onChange: handleChange,
            },
            {
              name: 'transactionDate',
              label: 'Date',
              type: 'date',
              value: formData.transactionDate,
              onChange: handleChange,
              required: true,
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
        <p>Are you sure you want to delete this transaction?</p>
      </Modal>
    </Layout>
  );
}
