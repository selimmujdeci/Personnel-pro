import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/index';
import api from '../utils/api';
import Layout from '../components/Layout';
import './DashboardPage.css';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout, metrics, setMetrics, setLoading } = useStore();

  useEffect(() => {
    const fetchMetrics = async () => {
      setLoading(true);
      try {
        const response = await api.get('/dashboard/metrics');
        setMetrics(response.data.data);
      } catch (error) {
        console.error('Failed to fetch metrics', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, [setMetrics, setLoading]);

  if (!metrics) {
    return <Layout><div className="loading">Loading...</div></Layout>;
  }

  return (
    <Layout>
      <div className="dashboard">
        <h1>Dashboard</h1>

        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-value">{metrics.totalPersonnel}</div>
            <div className="metric-label">Total Personnel</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">{metrics.activePersonnel}</div>
            <div className="metric-label">Active</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">₺{metrics.totalSalary.toFixed(2)}</div>
            <div className="metric-label">This Month Salary</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">₺{metrics.cashBalance.balance.toFixed(2)}</div>
            <div className="metric-label">Cash Balance</div>
          </div>
        </div>

        <div className="info-section">
          <h2>Quick Stats</h2>
          <div className="stats-table">
            <div className="stat-row">
              <span>Total Income:</span>
              <strong>₺{metrics.cashBalance.income.toFixed(2)}</strong>
            </div>
            <div className="stat-row">
              <span>Total Expenses:</span>
              <strong>₺{metrics.cashBalance.expense.toFixed(2)}</strong>
            </div>
            <div className="stat-row">
              <span>Total Paid:</span>
              <strong>₺{metrics.totalPaid.toFixed(2)}</strong>
            </div>
            <div className="stat-row">
              <span>Premium Status:</span>
              <strong>{user?.is_premium ? '✓ Premium' : '○ Free'}</strong>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
