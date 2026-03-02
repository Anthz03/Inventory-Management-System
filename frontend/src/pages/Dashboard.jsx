import { useEffect, useState } from 'react';
import client from '../api/client';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const StatCard = ({ icon, label, value, colorClass, bg }) => (
    <div className="stat-card" style={{ '--card-color': bg }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className={`stat-icon`} style={{ background: bg }}>
                <span>{icon}</span>
            </div>
        </div>
        <div className="stat-value gradient-text">{value}</div>
        <div className="stat-label">{label}</div>
    </div>
);

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div style={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '10px 16px' }}>
            <p style={{ color: '#94a3b8', fontSize: 12, marginBottom: 6 }}>{label}</p>
            {payload.map((p, i) => (
                <p key={i} style={{ color: p.color, fontSize: 13, fontWeight: 600 }}>
                    {p.name}: {p.value}
                </p>
            ))}
        </div>
    );
};

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [chart, setChart] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            client.get('/dashboard/stats'),
            client.get('/dashboard/chart'),
        ]).then(([s, c]) => {
            setStats(s.data);
            setChart(c.data);
        }).finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <div>
            <div className="stats-grid">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="stat-card"><div className="skeleton" style={{ height: 80 }} /></div>
                ))}
            </div>
        </div>
    );

    const statCards = [
        { icon: '📦', label: 'Total Products', value: stats?.totalProducts ?? 0, bg: 'rgba(99,102,241,0.15)' },
        { icon: '🏷️', label: 'Categories', value: stats?.totalCategories ?? 0, bg: 'rgba(139,92,246,0.15)' },
        { icon: '🏢', label: 'Suppliers', value: stats?.totalSuppliers ?? 0, bg: 'rgba(16,185,129,0.15)' },
        { icon: '⚠️', label: 'Low Stock Items', value: stats?.lowStock ?? 0, bg: 'rgba(245,158,11,0.15)' },
    ];

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Dashboard</h1>
                    <p className="page-subtitle">Overview of your inventory</p>
                </div>
            </div>

            <div className="stats-grid">
                {statCards.map((s, i) => <StatCard key={i} {...s} />)}
            </div>

            <div className="chart-grid">
                <div className="card">
                    <div className="card-title">📈 Stock Movements (Last 6 months)</div>
                    <ResponsiveContainer width="100%" height={240}>
                        <BarChart data={chart} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                            <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
                            <Bar dataKey="IN" name="Stock In" fill="#6366f1" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="OUT" name="Stock Out" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="card">
                    <div className="card-title">💰 Inventory Value</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div style={{ padding: '20px', background: 'rgba(99,102,241,0.1)', borderRadius: 12, border: '1px solid rgba(99,102,241,0.2)' }}>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Total Retail Value</div>
                            <div style={{ fontSize: 28, fontWeight: 800, color: '#6366f1' }}>${stats?.totalValue?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '0.00'}</div>
                        </div>
                        <div style={{ padding: '20px', background: 'rgba(16,185,129,0.1)', borderRadius: 12, border: '1px solid rgba(16,185,129,0.2)' }}>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Total Cost Value</div>
                            <div style={{ fontSize: 28, fontWeight: 800, color: '#10b981' }}>${stats?.totalCost?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '0.00'}</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card">
                <div className="card-title">🕐 Recent Transactions</div>
                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>SKU</th>
                                <th>Type</th>
                                <th>Quantity</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats?.recentTransactions?.map(tx => (
                                <tr key={tx.id}>
                                    <td>{tx.product_name}</td>
                                    <td><span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--text-muted)' }}>{tx.sku}</span></td>
                                    <td>
                                        <span className={`badge ${tx.type === 'IN' ? 'badge-success' : 'badge-warning'}`}>
                                            {tx.type === 'IN' ? '▲ IN' : '▼ OUT'}
                                        </span>
                                    </td>
                                    <td style={{ fontWeight: 600 }}>{tx.quantity}</td>
                                    <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{new Date(tx.created_at).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
