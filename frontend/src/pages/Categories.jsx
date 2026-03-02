import { useEffect, useState } from 'react';
import client from '../api/client';
import toast from 'react-hot-toast';

const EMPTY = { name: '', description: '' };

export default function Categories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(null);
    const [form, setForm] = useState(EMPTY);
    const [selected, setSelected] = useState(null);
    const [saving, setSaving] = useState(false);

    const load = () => {
        client.get('/categories')
            .then(r => setCategories(r.data))
            .catch(() => toast.error('Failed to load categories'))
            .finally(() => setLoading(false));
    };

    useEffect(() => { load(); }, []);

    const openAdd = () => { setForm(EMPTY); setModal('add'); };
    const openEdit = (c) => { setForm({ ...c }); setSelected(c); setModal('edit'); };
    const openDelete = (c) => { setSelected(c); setModal('delete'); };

    const handleSave = async (e) => {
        e.preventDefault(); setSaving(true);
        try {
            if (modal === 'add') {
                await client.post('/categories', form);
                toast.success('Category added!');
            } else {
                await client.put(`/categories/${selected.id}`, form);
                toast.success('Category updated!');
            }
            setModal(null); load();
        } catch (err) { toast.error(err.response?.data?.error || 'Error saving'); }
        finally { setSaving(false); }
    };

    const handleDelete = async () => {
        try {
            await client.delete(`/categories/${selected.id}`);
            toast.success('Category deleted!');
            setModal(null); load();
        } catch { toast.error('Failed to delete'); }
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Categories <span>({categories.length})</span></h1>
                    <p className="page-subtitle">Organise products into categories</p>
                </div>
                <button id="add-category-btn" className="btn btn-primary" onClick={openAdd}>+ Add Category</button>
            </div>

            <div className="card" style={{ padding: 0 }}>
                {loading ? <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div> : (
                    <div className="table-wrapper">
                        <table>
                            <thead><tr><th>Name</th><th>Description</th><th>Products</th><th>Created</th><th>Actions</th></tr></thead>
                            <tbody>
                                {categories.length === 0 && (
                                    <tr><td colSpan={5}><div className="empty-state"><div className="empty-icon">🏷️</div><p>No categories yet</p></div></td></tr>
                                )}
                                {categories.map(c => (
                                    <tr key={c.id}>
                                        <td><span style={{ fontWeight: 600 }}>{c.name}</span></td>
                                        <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{c.description || '—'}</td>
                                        <td><span className="badge badge-info">{c.product_count} products</span></td>
                                        <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{new Date(c.created_at).toLocaleDateString()}</td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 6 }}>
                                                <button className="btn btn-secondary btn-sm" onClick={() => openEdit(c)}>✏️ Edit</button>
                                                <button className="btn btn-danger btn-sm" onClick={() => openDelete(c)}>🗑 Delete</button>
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
                            <h2 className="modal-title">{modal === 'add' ? '➕ Add Category' : '✏️ Edit Category'}</h2>
                            <button className="modal-close" onClick={() => setModal(null)}>×</button>
                        </div>
                        <form onSubmit={handleSave}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Category Name *</label>
                                    <input className="form-input" placeholder="e.g. Electronics" required
                                        value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Description</label>
                                    <input className="form-input" placeholder="Optional description"
                                        value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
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
                            <h2 className="modal-title">🗑 Delete Category</h2>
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
