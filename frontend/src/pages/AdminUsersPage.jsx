import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const AdminUsersPage = () => {
    const { token, user } = useSelector((state) => state.auth);
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({ role: '', status: '' });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/admin/users', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(response.data.data);
        } catch (error) {
            toast.error('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    const updateUserRole = async (userId, role) => {
        try {
            await axios.put(`http://localhost:5000/api/admin/users/${userId}/role`,
                { role },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success('Role updated successfully');
            fetchUsers();
            setEditingUser(null);
        } catch (error) {
            toast.error('Failed to update role');
        }
    };

    const updateUserStatus = async (userId, status) => {
        try {
            await axios.put(`http://localhost:5000/api/admin/users/${userId}/status`,
                { status },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success(`User ${status === 'active' ? 'activated' : 'deactivated'}`);
            fetchUsers();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const deleteUser = async (userId, userName) => {
        if (window.confirm(`⚠️ Are you sure you want to delete "${userName}"? This cannot be undone.`)) {
            try {
                await axios.delete(`http://localhost:5000/api/admin/users/${userId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                toast.success('User deleted successfully');
                fetchUsers();
            } catch (error) {
                toast.error('Failed to delete user');
            }
        }
    };

    const isSuperAdmin = user?.role === 'super_admin';

    const getRoleColor = (role) => {
        const colors = {
            super_admin: '#9c27b0',
            admin: '#f44336',
            procurement_manager: '#2196f3',
            bid_manager: '#4caf50',
            analyst: '#ff9800',
            viewer: '#607d8b'
        };
        return colors[role] || '#666';
    };

    if (loading) return <div style={{ padding: '20px', textAlign: 'center' }}>Loading users...</div>;

    const styles = {
        container: {
            padding: '20px',
            maxWidth: '1400px',
            margin: '0 auto'
        },
        header: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
            flexWrap: 'wrap',
            gap: '15px'
        },
        title: {
            fontSize: '28px',
            color: '#333'
        },
        createBtn: {
            padding: '10px 20px',
            background: '#4caf50',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500'
        },
        tableContainer: {
            overflowX: 'auto',
            background: 'white',
            borderRadius: '16px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
        },
        table: {
            width: '100%',
            borderCollapse: 'collapse',
            minWidth: '800px'
        },
        th: {
            textAlign: 'left',
            padding: '15px',
            background: '#f8f9fa',
            borderBottom: '2px solid #e0e0e0',
            color: '#666',
            fontWeight: '600'
        },
        td: {
            padding: '15px',
            borderBottom: '1px solid #eee',
            color: '#333'
        },
        roleBadge: {
            display: 'inline-block',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: '500',
            color: 'white'
        },
        select: {
            padding: '6px 12px',
            border: '1px solid #ddd',
            borderRadius: '6px',
            fontSize: '12px',
            cursor: 'pointer'
        },
        editBtn: {
            padding: '6px 12px',
            background: '#2196f3',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            marginRight: '5px'
        },
        saveBtn: {
            padding: '6px 12px',
            background: '#4caf50',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            marginRight: '5px'
        },
        cancelBtn: {
            padding: '6px 12px',
            background: '#999',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
        },
        deactivateBtn: {
            padding: '6px 12px',
            background: '#ff9800',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            marginRight: '5px'
        },
        activateBtn: {
            padding: '6px 12px',
            background: '#4caf50',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            marginRight: '5px'
        },
        deleteBtn: {
            padding: '6px 12px',
            background: '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
        },
        statusActive: {
            color: '#4caf50',
            fontWeight: '500'
        },
        statusInactive: {
            color: '#f44336',
            fontWeight: '500'
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>👥 User Management</h1>
                {isSuperAdmin && (
                    <button
                        onClick={() => navigate('/admin/create')}
                        style={styles.createBtn}
                    >
                        + Create New Admin
                    </button>
                )}
            </div>

            <div style={styles.tableContainer}>
                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th style={styles.th}>Name</th>
                            <th style={styles.th}>Email</th>
                            <th style={styles.th}>Role</th>
                            <th style={styles.th}>Status</th>
                            <th style={styles.th}>Joined</th>
                            <th style={styles.th}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((u) => (
                            <tr key={u._id}>
                                <td style={styles.td}>
                                    {u.name}
                                    {u._id === user?.id && (
                                        <span style={{ marginLeft: '8px', fontSize: '10px', color: '#667eea' }}>(You)</span>
                                    )}
                                </td>
                                <td style={styles.td}>{u.email}</td>
                                <td style={styles.td}>
                                    {editingUser === u._id ? (
                                        <select
                                            value={formData.role}
                                            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                            style={styles.select}
                                        >
                                            <option value="super_admin">Super Admin</option>
                                            <option value="admin">Admin</option>
                                            <option value="procurement_manager">Procurement Manager</option>
                                            <option value="bid_manager">Bid Manager</option>
                                            <option value="analyst">Analyst</option>
                                            <option value="viewer">Viewer</option>
                                        </select>
                                    ) : (
                                        <span style={{
                                            ...styles.roleBadge,
                                            backgroundColor: getRoleColor(u.role)
                                        }}>
                                            {u.role}
                                        </span>
                                    )}
                                </td>
                                <td style={styles.td}>
                                    <span style={u.status === 'active' ? styles.statusActive : styles.statusInactive}>
                                        {u.status === 'active' ? '🟢 Active' : '🔴 Inactive'}
                                    </span>
                                </td>
                                <td style={styles.td}>{new Date(u.createdAt).toLocaleDateString()}</td>
                                <td style={styles.td}>
                                    {editingUser === u._id ? (
                                        <>
                                            <button onClick={() => updateUserRole(u._id, formData.role)} style={styles.saveBtn}>Save</button>
                                            <button onClick={() => setEditingUser(null)} style={styles.cancelBtn}>Cancel</button>
                                        </>
                                    ) : (
                                        <>
                                            <button onClick={() => {
                                                setEditingUser(u._id);
                                                setFormData({ role: u.role, status: u.status });
                                            }} style={styles.editBtn}>Edit Role</button>

                                            {u.status === 'active' ? (
                                                <button onClick={() => updateUserStatus(u._id, 'inactive')} style={styles.deactivateBtn}>Deactivate</button>
                                            ) : (
                                                <button onClick={() => updateUserStatus(u._id, 'active')} style={styles.activateBtn}>Activate</button>
                                            )}

                                            {isSuperAdmin && u._id !== user?.id && (
                                                <button onClick={() => deleteUser(u._id, u.name)} style={styles.deleteBtn}>Delete</button>
                                            )}
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminUsersPage;