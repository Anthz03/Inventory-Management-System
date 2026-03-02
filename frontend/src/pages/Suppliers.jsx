import { useEffect, useState } from 'react';
import client from '../api/client';
import toast from 'react-hot-toast';

const EMPTY = { name: '', email: '', phone: '', address: '' };

export default function Suppliers() {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(null);
    const [form, setForm] = useState(EMPTY);
    const [selected, setSelected] = useState(null);
    const [saving, setSaving] = useState(false);

    const load = () => {
        client.get('/suppliers')
            .then(r => setSuppliers(r.data))
            .catch(() => toast.error('Failed to load suppliers'))
            .finally(() => setLoading(false));
    };

    useEffect(() => { load(); }, []);

    const openAdd = () => { setForm(EMPTY); setModal('add'); };
    const openEdit = (s) => { setForm({ ...s }); setSelected(s); setModal('edit'); };
    const openDelete = (s) => { setSelected(s); setModal('delete'); };

    const handleSave = async (e) => {
        e.preventDefault(); setSaving(true);
        try {
            if (modal === 'add') {
                await client.post('/suppliers', form);
                toast.success('Supplier added!');
            } else {
                await client.put(`/suppliers/${selected.id}`, form);
                toast.success('Supplier updated!');
            }
            setModal(null); load();
        } catch (err) { toast.error(err.response?.data?.error || 'Error saving'); }
        finally { setSaving(false); }
    };

    const handleDelete = async () => {
        try {
            await client.delete(`/suppliers/${selected.id}`);
            toast.success('Supplier deleted!');
            setModal(null); load();
        } catch { toast.error('Failed to delete'); }
    };

    const inp = (f) => ({ value: form[f] || '', onChange: e => setForm({ ...form, [f]: e.target.value }) });

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Suppliers <span>({suppliers.length})</span></h1>
                    <p className="page-subtitle">Manage your product suppliers</p>
                </div>
                <button id="add-supplier-btn" className="btn btn-primary" onClick={openAdd}>+ Add Supplier</button>
            </div>

            <div className="card" style={{ padding: 0 }}>
                {loading ? <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div> : (
                    <div className="table-wrapper">
                        <table>
                            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Products</th><th>Address</th><th>Actions</th></tr></thead>
                            <tbody>
                                {suppliers.length === 0 && (
                                    <tr><td colSpan={6}><div className="empty-state"><div className="empty-icon">🏢</div><p>No suppliers yet</p></div></td></tr>
                                )}
                                {suppliers.map(s => (
                                    <tr key={s.id}>
                                        <td><span style={{ fontWeight: 600 }}>{s.name}</span></td>
                                        <td style={{ fontSize: 13 }}>{s.email || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                                        <td style={{ fontSize: 13 }}>{s.phone || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                                        <td><span className="badge badge-purple">{s.product_count} products</span></td>
                                        <td style={{ color: 'var(--text-secondary)', fontSize: 13, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {s.address || <span style={{ color: 'var(--text-muted)' }}>—</span>}
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 6 }}>
                                                <button className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}>✏️ Edit</button>
                                                <button className="btn btn-danger btn-sm" onClick={() => openDelete(s)}>🗑 Delete</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {(modal === 'add' || modal === 'edit') && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
                    <div className="modal">
                        <div className="modal-header">
                            <h2 className="modal-title">{modal === 'add' ? '➕ Add Supplier' : '✏️ Edit Supplier'}</h2>
                            <button className="modal-close" onClick={() => setModal(null)}>×</button>
                        </div>
                        <form onSubmit={handleSave}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Supplier Name *</label>
                                    <input className="form-input" placeholder="e.g. TechCorp Inc." required {...inp('name')} />
                                </div>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label className="form-label">Email</label>
                                        <input className="form-input" type="email" placeholder="contact@supplier.com" {...inp('email')} />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Phone</label>
                                        <input className="form-input" placeholder="+1-800-000-0000" {...inp('phone')} />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Address</label>
                                    <input className="form-input" placeholder="123 Business St, City, ST" {...inp('address')} />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {modal === 'delete' && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
                    <div className="modal">
                        <div className="modal-header">
                            <h2 className="modal-title">🗑 Delete Supplier</h2>
                            <button className="modal-close" onClick={() => setModal(null)}>×</button>
                        </div>
                        <div className="modal-body">
                            <p style={{ color: 'var(--text-secondary)' }}>Delete <strong style={{ color: 'var(--text-primary)' }}>{selected?.name}</strong>? This cannot be undone.</p>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                            <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
