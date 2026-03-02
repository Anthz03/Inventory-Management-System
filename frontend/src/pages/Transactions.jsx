import { useEffect, useState } from 'react';
import client from '../api/client';
import toast from 'react-hot-toast';

const EMPTY_TX = { product_id: '', type: 'IN', quantity: 1, note: '' };

export default function Transactions() {
    const [transactions, setTransactions] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(false);
    const [form, setForm] = useState(EMPTY_TX);
    const [saving, setSaving] = useState(false);

    const load = () => {
        Promise.all([client.get('/transactions'), client.get('/products')])
            .then(([t, p]) => { setTransactions(t.data); setProducts(p.data); })
            .catch(() => toast.error('Failed to load'))
            .finally(() => setLoading(false));
    };

    useEffect(() => { load(); }, []);

    const handleAdd = async (e) => {
        e.preventDefault(); setSaving(true);
        try {
            await client.post('/transactions', { ...form, quantity: Number(form.quantity) });
            toast.success(`Stock ${form.type === 'IN' ? 'added' : 'removed'} successfully!`);
            setModal(false); setForm(EMPTY_TX); load();
        } catch (err) { toast.error(err.response?.data?.error || 'Error creating transaction'); }
        finally { setSaving(false); }
    };

    const inp = (f) => ({ value: form[f], onChange: e => setForm({ ...form, [f]: e.target.value }) });

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Transactions <span>({transactions.length})</span></h1>
                    <p className="page-subtitle">Track all stock movements</p>
                </div>
                <button id="add-transaction-btn" className="btn btn-primary" onClick={() => setModal(true)}>+ Stock Movement</button>
            </div>

            <div className="card" style={{ padding: 0 }}>
                {loading ? <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div> : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr><th>#</th><th>Product</th><th>SKU</th><th>Type</th><th>Qty</th><th>Note</th><th>By</th><th>Date</th></tr>
                            </thead>
                            <tbody>
                                {transactions.length === 0 && (
                                    <tr><td colSpan={8}><div className="empty-state"><div className="empty-icon">🔄</div><p>No transactions yet</p></div></td></tr>
                                )}
                                {transactions.map(tx => (
                                    <tr key={tx.id}>
                                        <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>#{tx.id}</td>
                                        <td style={{ fontWeight: 600 }}>{tx.product_name}</td>
                                        <td><span style={{ fontFamily: 'monospace', fontSize: 11, background: 'rgba(255,255,255,0.05)', padding: '2px 7px', borderRadius: 4 }}>{tx.sku}</span></td>
                                        <td>
                                            <span className={`badge ${tx.type === 'IN' ? 'badge-success' : 'badge-warning'}`}>
                                                {tx.type === 'IN' ? '▲ Stock In' : '▼ Stock Out'}
                                            </span>
                                        </td>
                                        <td>
                                            <span style={{ fontWeight: 700, fontSize: 15, color: tx.type === 'IN' ? 'var(--accent-success)' : 'var(--accent-warning)' }}>
                                                {tx.type === 'IN' ? '+' : '-'}{tx.quantity}
                                            </span>
                                        </td>
                                        <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{tx.note || '—'}</td>
                                        <td style={{ fontSize: 13 }}>{tx.created_by_name || '—'}</td>
                                        <td style={{ color: 'var(--text-muted)', fontSize: 12, whiteSpace: 'nowrap' }}>
                                            {new Date(tx.created_at).toLocaleDateString()} {new Date(tx.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {modal && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
                    <div className="modal">
                        <div className="modal-header">
                            <h2 className="modal-title">🔄 New Stock Movement</h2>
                            <button className="modal-close" onClick={() => setModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleAdd}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Product *</label>
                                    <select className="form-select" required {...inp('product_id')}>
                                        <option value="">— Select a product —</option>
                                        {products.map(p => (
                                            <option key={p.id} value={p.id}>{p.name} (SKU: {p.sku}) — Qty: {p.quantity}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label className="form-label">Movement Type *</label>
                                        <select className="form-select" {...inp('type')}>
                                            <option value="IN">▲ Stock In (Receive)</option>
                                            <option value="OUT">▼ Stock Out (Dispatch)</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Quantity *</label>
                                        <input className="form-input" type="number" min="1" required {...inp('quantity')} />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Note</label>
                                    <input className="form-input" placeholder="e.g. Monthly restock, sold to customer..." {...inp('note')} />
                                </div>
                                {form.type === 'OUT' && form.product_id && (() => {
                                    const prod = products.find(p => String(p.id) === String(form.product_id));
                                    return prod ? (
                                        <div style={{ padding: '10px 14px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 8, fontSize: 13, color: 'var(--accent-warning)' }}>
                                            ⚠️ Current stock: <strong>{prod.quantity}</strong>. Max you can remove: <strong>{prod.quantity}</strong>.
                                        </div>
                                    ) : null;
                                })()}
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Processing...' : 'Confirm Movement'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
