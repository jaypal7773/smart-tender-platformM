import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const AdminTendersPage = () => {
    const { token, user } = useSelector((state) => state.auth);
    const navigate = useNavigate();
    const [tenders, setTenders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingTender, setEditingTender] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        estimatedValue: '',
        category: '',
        bidSubmissionDeadline: '',
        emdAmount: '',
        tenderFee: '',
        status: 'active'
    });
    const [stats, setStats] = useState({
        total: 0,
        active: 0,
        expired: 0,
        highValue: 0
    });
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchTenders();
        fetchStats();
    }, []);

    const fetchTenders = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/tenders', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTenders(response.data.data);
        } catch (error) {
            console.error('Error:', error);
            // Demo data
            setTenders([
                { _id: '1', title: 'IT Hardware Supply', estimatedValue: { amount: 25000000 }, category: 'IT Software', bidSubmissionDeadline: '2024-03-15', status: 'active', eligibilityScore: 85 },
                { _id: '2', title: 'Office Building Construction', estimatedValue: { amount: 150000000 }, category: 'Infrastructure', bidSubmissionDeadline: '2024-03-20', status: 'active', eligibilityScore: 45 },
                { _id: '3', title: 'Cloud Migration Services', estimatedValue: { amount: 30000000 }, category: 'IT Software', bidSubmissionDeadline: '2024-03-10', status: 'expired', eligibilityScore: 92 },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/tenders/stats', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStats(response.data.data);
        } catch (error) {
            setStats({ total: 45, active: 28, expired: 12, highValue: 8 });
        }
    };

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleAddTender = async (e) => {
        e.preventDefault();
        try {
            const newTender = {
                ...formData,
                estimatedValue: { amount: parseFloat(formData.estimatedValue), currency: 'INR' }
            };

            // API call to create tender
            const response = await axios.post('http://localhost:5000/api/tenders', newTender, {
                headers: { Authorization: `Bearer ${token}` }
            });

            toast.success('Tender added successfully!');
            setShowAddModal(false);
            setFormData({
                title: '', description: '', estimatedValue: '', category: '',
                bidSubmissionDeadline: '', emdAmount: '', tenderFee: '', status: 'active'
            });
            fetchTenders();
            fetchStats();
        } catch (error) {
            // For demo, add locally
            const demoNewTender = {
                _id: Date.now().toString(),
                title: formData.title,
                description: formData.description,
                estimatedValue: { amount: parseFloat(formData.estimatedValue) },
                category: formData.category,
                bidSubmissionDeadline: formData.bidSubmissionDeadline,
                status: 'active',
                eligibilityScore: Math.floor(Math.random() * 100)
            };
            setTenders([demoNewTender, ...tenders]);
            toast.success('Tender added successfully! (Demo)');
            setShowAddModal(false);
            setFormData({
                title: '', description: '', estimatedValue: '', category: '',
                bidSubmissionDeadline: '', emdAmount: '', tenderFee: '', status: 'active'
            });
        }
    };

    const handleUpdateTender = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`http://localhost:5000/api/tenders/${editingTender._id}`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Tender updated successfully!');
            setEditingTender(null);
            fetchTenders();
        } catch (error) {
            // Demo update
            const updatedTenders = tenders.map(t =>
                t._id === editingTender._id ? { ...t, ...formData, estimatedValue: { amount: parseFloat(formData.estimatedValue) } } : t
            );
            setTenders(updatedTenders);
            toast.success('Tender updated successfully! (Demo)');
            setEditingTender(null);
        }
    };

    const deleteTender = async (tenderId, title) => {
        if (window.confirm(`Delete tender "${title}"? This cannot be undone.`)) {
            try {
                await axios.delete(`http://localhost:5000/api/tenders/${tenderId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                toast.success('Tender deleted');
                fetchTenders();
                fetchStats();
            } catch (error) {
                // Demo delete
                setTenders(tenders.filter(t => t._id !== tenderId));
                toast.success('Tender deleted (Demo)');
            }
        }
    };

    const updateTenderStatus = async (tenderId, status) => {
        try {
            await axios.put(`http://localhost:5000/api/tenders/${tenderId}/status`,
                { status },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success(`Tender marked as ${status}`);
            fetchTenders();
        } catch (error) {
            const updatedTenders = tenders.map(t =>
                t._id === tenderId ? { ...t, status: status } : t
            );
            setTenders(updatedTenders);
            toast.success(`Tender marked as ${status} (Demo)`);
        }
    };

    const formatCurrency = (amount) => {
        if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
        if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
        return `₹${amount.toLocaleString()}`;
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'active': return '#4caf50';
            case 'expired': return '#f44336';
            case 'draft': return '#ff9800';
            default: return '#999';
        }
    };

    const categories = ['IT Software', 'Infrastructure', 'Services', 'Consulting', 'Goods Supply', 'Other'];

    const filteredTenders = tenders.filter(tender => {
        if (filter === 'active') return tender.status === 'active';
        if (filter === 'expired') return tender.status === 'expired';
        return true;
    }).filter(tender =>
        tender.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tender.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const styles = {
        container: { padding: '20px', maxWidth: '1400px', margin: '0 auto' },
        header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' },
        title: { fontSize: '28px', color: '#333' },
        addBtn: { padding: '10px 20px', background: '#4caf50', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '500' },
        statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' },
        statCard: { background: 'white', borderRadius: '16px', padding: '20px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
        statValue: { fontSize: '32px', fontWeight: 'bold', color: '#667eea' },
        statLabel: { color: '#666', marginTop: '5px' },
        filterBar: { display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' },
        searchInput: { flex: 1, padding: '10px 15px', border: '2px solid #e0e0e0', borderRadius: '10px', fontSize: '14px', minWidth: '200px' },
        filterBtn: { padding: '8px 16px', border: 'none', borderRadius: '20px', cursor: 'pointer', background: '#f0f0f0', color: '#666' },
        activeFilter: { background: '#667eea', color: 'white' },
        tableContainer: { overflowX: 'auto', background: 'white', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
        table: { width: '100%', borderCollapse: 'collapse', minWidth: '900px' },
        th: { textAlign: 'left', padding: '15px', background: '#f8f9fa', borderBottom: '2px solid #e0e0e0', fontWeight: '600', color: '#666' },
        td: { padding: '15px', borderBottom: '1px solid #eee', color: '#333' },
        statusBadge: { display: 'inline-block', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '500', color: 'white' },
        editBtn: { padding: '6px 12px', background: '#2196f3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '5px' },
        deleteBtn: { padding: '6px 12px', background: '#f44336', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
        viewBtn: { padding: '6px 12px', background: '#4caf50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '5px' },
        modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
        modal: { background: 'white', borderRadius: '20px', padding: '30px', width: '90%', maxWidth: '600px', maxHeight: '80vh', overflowY: 'auto' },
        modalTitle: { fontSize: '24px', marginBottom: '20px', color: '#333' },
        formGroup: { marginBottom: '15px' },
        label: { display: 'block', marginBottom: '5px', fontWeight: '500', color: '#333' },
        input: { width: '100%', padding: '10px', border: '2px solid #e0e0e0', borderRadius: '8px', fontSize: '14px' },
        select: { width: '100%', padding: '10px', border: '2px solid #e0e0e0', borderRadius: '8px', fontSize: '14px', background: 'white' },
        textarea: { width: '100%', padding: '10px', border: '2px solid #e0e0e0', borderRadius: '8px', fontSize: '14px', minHeight: '80px' },
        modalButtons: { display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' },
        saveBtn: { padding: '10px 20px', background: '#4caf50', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' },
        cancelBtn: { padding: '10px 20px', background: '#999', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }
    };

    if (loading) return <div style={{ textAlign: 'center', padding: '50px' }}>Loading tenders...</div>;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>📋 Tender Management</h1>
                <button onClick={() => setShowAddModal(true)} style={styles.addBtn}>+ Add New Tender</button>
            </div>

            {/* Stats Cards */}
            <div style={styles.statsGrid}>
                <div style={styles.statCard}><div style={styles.statValue}>{stats.total || tenders.length}</div><div style={styles.statLabel}>Total Tenders</div></div>
                <div style={styles.statCard}><div style={styles.statValue}>{stats.active || tenders.filter(t => t.status === 'active').length}</div><div style={styles.statLabel}>Active Tenders</div></div>
                <div style={styles.statCard}><div style={styles.statValue}>{stats.expired || tenders.filter(t => t.status === 'expired').length}</div><div style={styles.statLabel}>Expired Tenders</div></div>
                <div style={styles.statCard}><div style={styles.statValue}>{stats.highValue || tenders.filter(t => t.estimatedValue?.amount > 50000000).length}</div><div style={styles.statLabel}>High Value (₹5Cr+)</div></div>
            </div>

            {/* Filter Bar */}
            <div style={styles.filterBar}>
                <input type="text" placeholder="🔍 Search by title or category..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={styles.searchInput} />
                <button onClick={() => setFilter('all')} style={{ ...styles.filterBtn, ...(filter === 'all' ? styles.activeFilter : {}) }}>All</button>
                <button onClick={() => setFilter('active')} style={{ ...styles.filterBtn, ...(filter === 'active' ? styles.activeFilter : {}) }}>Active</button>
                <button onClick={() => setFilter('expired')} style={{ ...styles.filterBtn, ...(filter === 'expired' ? styles.activeFilter : {}) }}>Expired</button>
            </div>

            {/* Tenders Table */}
            <div style={styles.tableContainer}>
                <table style={styles.table}>
                    <thead><tr><th style={styles.th}>Title</th><th style={styles.th}>Value</th><th style={styles.th}>Category</th><th style={styles.th}>Deadline</th><th style={styles.th}>Score</th><th style={styles.th}>Status</th><th style={styles.th}>Actions</th></tr></thead>
                    <tbody>
                        {filteredTenders.map((tender) => (
                            <tr key={tender._id}>
                                <td style={styles.td}><strong>{tender.title}</strong></td>
                                <td style={styles.td}>{formatCurrency(tender.estimatedValue?.amount)}</td>
                                <td style={styles.td}>{tender.category || 'N/A'}</td>
                                <td style={styles.td}>{new Date(tender.bidSubmissionDeadline).toLocaleDateString()}</td>
                                <td style={styles.td}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <div style={{ width: '60px', height: '6px', background: '#e0e0e0', borderRadius: '3px' }}>
                                            <div style={{ width: `${tender.eligibilityScore || 0}%`, height: '100%', background: '#667eea', borderRadius: '3px' }} />
                                        </div>
                                        <span>{tender.eligibilityScore || 0}%</span>
                                    </div>
                                </td>
                                <td style={styles.td}>
                                    <select value={tender.status} onChange={(e) => updateTenderStatus(tender._id, e.target.value)} style={{ padding: '4px 8px', borderRadius: '4px', border: `1px solid ${getStatusColor(tender.status)}`, background: 'white' }}>
                                        <option value="active">Active</option><option value="expired">Expired</option><option value="draft">Draft</option>
                                    </select>
                                </td>
                                <td style={styles.td}>
                                    <button onClick={() => navigate(`/tenders/${tender._id}`)} style={styles.viewBtn}>View</button>
                                    <button onClick={() => deleteTender(tender._id, tender.title)} style={styles.deleteBtn}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Add Tender Modal */}
            {showAddModal && (
                <div style={styles.modalOverlay} onClick={() => setShowAddModal(false)}>
                    <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <h2 style={styles.modalTitle}>Add New Tender</h2>
                        <form onSubmit={handleAddTender}>
                            <div style={styles.formGroup}><label style={styles.label}>Title *</label><input type="text" name="title" value={formData.title} onChange={handleInputChange} style={styles.input} required /></div>
                            <div style={styles.formGroup}><label style={styles.label}>Description</label><textarea name="description" value={formData.description} onChange={handleInputChange} style={styles.textarea} /></div>
                            <div style={styles.formGroup}><label style={styles.label}>Estimated Value (₹) *</label><input type="number" name="estimatedValue" value={formData.estimatedValue} onChange={handleInputChange} style={styles.input} required /></div>
                            <div style={styles.formGroup}><label style={styles.label}>Category *</label><select name="category" value={formData.category} onChange={handleInputChange} style={styles.select} required><option value="">Select Category</option>{categories.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                            <div style={styles.formGroup}><label style={styles.label}>Deadline *</label><input type="date" name="bidSubmissionDeadline" value={formData.bidSubmissionDeadline} onChange={handleInputChange} style={styles.input} required /></div>
                            <div style={styles.formGroup}><label style={styles.label}>EMD Amount (₹)</label><input type="number" name="emdAmount" value={formData.emdAmount} onChange={handleInputChange} style={styles.input} /></div>
                            <div style={styles.formGroup}><label style={styles.label}>Tender Fee (₹)</label><input type="number" name="tenderFee" value={formData.tenderFee} onChange={handleInputChange} style={styles.input} /></div>
                            <div style={styles.formGroup}><label style={styles.label}>Status</label><select name="status" value={formData.status} onChange={handleInputChange} style={styles.select}><option value="active">Active</option><option value="draft">Draft</option></select></div>
                            <div style={styles.modalButtons}><button type="submit" style={styles.saveBtn}>Add Tender</button><button type="button" onClick={() => setShowAddModal(false)} style={styles.cancelBtn}>Cancel</button></div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminTendersPage;