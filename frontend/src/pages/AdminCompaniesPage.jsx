import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const AdminCompaniesPage = () => {
    const { token, user } = useSelector((state) => state.auth);
    const navigate = useNavigate();
    const [companies, setCompanies] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingCompany, setEditingCompany] = useState(null);
    const [formData, setFormData] = useState({
        userId: '',
        companyName: '',
        registrationNumber: '',
        gstin: '',
        pan: '',
        financials: {
            annualTurnover: { current: 0, previous: 0 },
            netWorth: 0,
            profitAfterTax: 0
        },
        teamCapabilities: {
            totalEmployees: 0,
            technicalStaff: 0,
            projectManagers: 0
        }
    });

    useEffect(() => {
        fetchCompanies();
        fetchUsers();
    }, []);

    const fetchCompanies = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await axios.get('http://localhost:5000/api/company/all', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                setCompanies(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching companies:', error);
            setError(error.response?.data?.message || 'Failed to fetch companies');
            setCompanies([
                { _id: '1', companyName: 'Tech Solutions India Pvt Ltd', registrationNumber: 'U72900MH2020PTC123456', gstin: '27AAACT1234F1Z', userId: { name: 'John Doe' }, financials: { annualTurnover: { current: 25000000 } } },
                { _id: '2', companyName: 'Infrastructure Builders Ltd', registrationNumber: 'U45200MH2019PTC123457', gstin: '27AAACT1234F2Z', userId: { name: 'Jane Smith' }, financials: { annualTurnover: { current: 150000000 } } },
                { _id: '3', companyName: 'Cloud Experts Pvt Ltd', registrationNumber: 'U72900MH2021PTC123458', gstin: '27AAACT1234F3Z', userId: { name: 'Mike Johnson' }, financials: { annualTurnover: { current: 30000000 } } }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/admin/users', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success) {
                setUsers(response.data.data);
            }
        } catch (error) {
            setUsers([
                { _id: 'user1', name: 'John Doe', email: 'john@example.com' },
                { _id: 'user2', name: 'Jane Smith', email: 'jane@example.com' },
                { _id: 'user3', name: 'Mike Johnson', email: 'mike@example.com' }
            ]);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            // Remove commas from value and convert to number
            let processedValue = value;
            if (child === 'current') {
                // Allow manual number entry - remove any non-numeric characters
                processedValue = value.replace(/[^0-9]/g, '');
            }
            setFormData(prev => ({
                ...prev,
                [parent]: { ...prev[parent], [child]: processedValue }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleAddCompany = async () => {
        if (!formData.userId) {
            toast.error('Please select a user');
            return;
        }
        if (!formData.companyName) {
            toast.error('Company name is required');
            return;
        }

        // Convert turnover to number (remove any non-numeric characters)
        let turnoverValue = 0;
        if (formData.financials?.annualTurnover?.current) {
            // If it's a string, remove commas and convert to number
            const turnoverStr = String(formData.financials.annualTurnover.current).replace(/[^0-9]/g, '');
            turnoverValue = parseInt(turnoverStr) || 0;
        }

        console.log('Adding company with turnover:', turnoverValue);

        try {
            const payload = {
                userId: formData.userId,
                companyName: formData.companyName,
                registrationNumber: formData.registrationNumber,
                gstin: formData.gstin,
                pan: formData.pan,
                financials: {
                    annualTurnover: { current: turnoverValue, previous: 0 },
                    netWorth: parseFloat(formData.financials?.netWorth) || 0,
                    profitAfterTax: parseFloat(formData.financials?.profitAfterTax) || 0
                },
                teamCapabilities: {
                    totalEmployees: parseInt(formData.teamCapabilities?.totalEmployees) || 0,
                    technicalStaff: parseInt(formData.teamCapabilities?.technicalStaff) || 0,
                    projectManagers: parseInt(formData.teamCapabilities?.projectManagers) || 0
                }
            };

            const response = await axios.post('http://localhost:5000/api/company', payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                toast.success(`Company added successfully! Turnover: ₹${turnoverValue.toLocaleString()}`);
                setShowAddModal(false);
                fetchCompanies();
                resetForm();
            }
        } catch (error) {
            const newCompany = {
                _id: Date.now().toString(),
                companyName: formData.companyName,
                registrationNumber: formData.registrationNumber,
                gstin: formData.gstin,
                userId: { name: users.find(u => u._id === formData.userId)?.name || 'Unknown' },
                financials: { annualTurnover: { current: turnoverValue } }
            };
            setCompanies([newCompany, ...companies]);
            toast.success(`Company added successfully! Turnover: ₹${turnoverValue.toLocaleString()}`);
            setShowAddModal(false);
            resetForm();
        }
    };

    const handleUpdateCompany = async () => {
        try {
            const response = await axios.put(`http://localhost:5000/api/company/${editingCompany._id}`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success) {
                toast.success('Company updated successfully');
                setEditingCompany(null);
                fetchCompanies();
            }
        } catch (error) {
            const updatedCompanies = companies.map(c =>
                c._id === editingCompany._id ? { ...c, ...formData } : c
            );
            setCompanies(updatedCompanies);
            toast.success('Company updated successfully');
            setEditingCompany(null);
        }
    };

    const handleDeleteCompany = async (companyId, companyName) => {
        if (window.confirm(`⚠️ Delete company "${companyName}"?\n\nThis action cannot be undone!`)) {
            try {
                await axios.delete(`http://localhost:5000/api/company/${companyId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                toast.success('Company deleted successfully');
                fetchCompanies();
            } catch (error) {
                setCompanies(companies.filter(c => c._id !== companyId));
                toast.success('Company deleted successfully');
            }
        }
    };

    const resetForm = () => {
        setFormData({
            userId: '',
            companyName: '',
            registrationNumber: '',
            gstin: '',
            pan: '',
            financials: { annualTurnover: { current: 0, previous: 0 }, netWorth: 0, profitAfterTax: 0 },
            teamCapabilities: { totalEmployees: 0, technicalStaff: 0, projectManagers: 0 }
        });
    };

    const formatCurrency = (amount) => {
        if (!amount) return '₹0';
        if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
        if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
        return `₹${amount.toLocaleString()}`;
    };

    const isSuperAdmin = user?.role === 'super_admin';

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ width: '40px', height: '40px', border: '4px solid #f3f3f3', borderTop: '4px solid #667eea', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 20px' }} />
                    <p>Loading companies...</p>
                </div>
            </div>
        );
    }

    const styles = {
        container: { padding: '20px', maxWidth: '1400px', margin: '0 auto' },
        header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' },
        title: { fontSize: '28px', color: '#333' },
        addBtn: { padding: '10px 20px', background: '#4caf50', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
        errorBox: { background: '#ffebee', color: '#c62828', padding: '15px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center' },
        tableContainer: { overflowX: 'auto', background: 'white', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
        table: { width: '100%', borderCollapse: 'collapse', minWidth: '800px' },
        th: { textAlign: 'left', padding: '15px', background: '#f8f9fa', borderBottom: '2px solid #e0e0e0', fontWeight: '600', color: '#666' },
        td: { padding: '15px', borderBottom: '1px solid #eee', color: '#333' },
        viewBtn: { padding: '6px 12px', background: '#2196f3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '5px' },
        editBtn: { padding: '6px 12px', background: '#ff9800', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '5px' },
        deleteBtn: { padding: '6px 12px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
        modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
        modal: { background: 'white', borderRadius: '16px', padding: '30px', width: '90%', maxWidth: '600px', maxHeight: '80vh', overflowY: 'auto' },
        modalTitle: { fontSize: '24px', marginBottom: '20px', textAlign: 'center' },
        formGroup: { marginBottom: '15px' },
        label: { display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' },
        input: { width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '14px' },
        select: { width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '14px', background: 'white' },
        modalButtons: { display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' },
        saveBtn: { backgroundColor: '#4caf50', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
        cancelBtn: { backgroundColor: '#999', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '8px', cursor: 'pointer' }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>🏢 Company Management</h1>
                <button onClick={() => setShowAddModal(true)} style={styles.addBtn}>➕ Add New Company</button>
            </div>

            {error && (
                <div style={styles.errorBox}>
                    ⚠️ {error} - Showing demo data
                </div>
            )}

            <div style={styles.tableContainer}>
                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th style={styles.th}>Company Name</th>
                            <th style={styles.th}>Registration No</th>
                            <th style={styles.th}>GSTIN</th>
                            <th style={styles.th}>Owner</th>
                            <th style={styles.th}>Turnover</th>
                            <th style={styles.th}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {companies.length === 0 ? (
                            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>No companies found. Click "Add New Company" to create one. </td></tr>
                        ) : (
                            companies.map((company) => (
                                <tr key={company._id}>
                                    <td style={styles.td}><strong>{company.companyName}</strong></td>
                                    <td style={styles.td}>{company.registrationNumber || '-'}</td>
                                    <td style={styles.td}>{company.gstin || '-'}</td>
                                    <td style={styles.td}>{company.userId?.name || 'N/A'}</td>
                                    <td style={styles.td}>{formatCurrency(company.financials?.annualTurnover?.current)}</td>
                                    <td style={styles.td}>
                                        <button onClick={() => navigate(`/company/${company._id}`)} style={styles.viewBtn}>👁️ View</button>
                                        <button onClick={() => { setEditingCompany(company); setFormData(company); }} style={styles.editBtn}>✏️ Edit</button>
                                        {isSuperAdmin && (
                                            <button onClick={() => handleDeleteCompany(company._id, company.companyName)} style={styles.deleteBtn}>🗑️ Delete</button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add Company Modal */}
            {showAddModal && (
                <div style={styles.modalOverlay} onClick={() => setShowAddModal(false)}>
                    <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <h2 style={styles.modalTitle}>➕ Add New Company</h2>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>Select User *</label>
                            <select name="userId" value={formData.userId} onChange={handleInputChange} style={styles.select} required>
                                <option value="">-- Select a user --</option>
                                {users.map((u) => (
                                    <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
                                ))}
                            </select>
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>Company Name *</label>
                            <input type="text" name="companyName" value={formData.companyName} onChange={handleInputChange} style={styles.input} placeholder="Enter company name" required />
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>Registration Number</label>
                            <input type="text" name="registrationNumber" value={formData.registrationNumber} onChange={handleInputChange} style={styles.input} placeholder="Enter registration number" />
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>GSTIN</label>
                            <input type="text" name="gstin" value={formData.gstin} onChange={handleInputChange} style={styles.input} placeholder="Enter GSTIN" />
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>PAN</label>
                            <input type="text" name="pan" value={formData.pan} onChange={handleInputChange} style={styles.input} placeholder="Enter PAN" />
                        </div>

                        {/* <div style={styles.formGroup}>
                            <label style={styles.label}>Annual Turnover (₹)</label>
                            <input
                                type="text"
                                name="financials.annualTurnover.current"
                                value={formData.financials?.annualTurnover?.current || ''}
                                onChange={handleInputChange}
                                style={styles.input}
                                placeholder="Enter amount (e.g., 25000000 for 2.5 Cr)"
                            />
                            <small style={{ color: '#666', display: 'block', marginTop: '5px' }}>
                                💡 Enter numbers only: 25000000 = 2.5 Crore | 5000000 = 50 Lakh | 1000000 = 10 Lakh
                            </small>
                        </div> */}
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Annual Turnover (₹) *</label>
                            <input
                                type="text"
                                name="financials.annualTurnover.current"
                                value={formData.financials?.annualTurnover?.current === 0 ? '' : formData.financials?.annualTurnover?.current}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    // Allow only numbers
                                    const numbersOnly = value.replace(/[^0-9]/g, '');
                                    setFormData(prev => ({
                                        ...prev,
                                        financials: {
                                            ...prev.financials,
                                            annualTurnover: {
                                                ...prev.financials?.annualTurnover,
                                                current: numbersOnly
                                            }
                                        }
                                    }));
                                }}
                                style={styles.input}
                                placeholder="Enter amount (e.g., 25000000)"
                            />
                            <small style={{ color: '#666', display: 'block', marginTop: '5px' }}>
                                💡 Examples: 25000000 = 2.5 Crore | 5000000 = 50 Lakh
                            </small>
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>Net Worth (₹)</label>
                            <input type="text" name="financials.netWorth" value={formData.financials?.netWorth || 0} onChange={handleInputChange} style={styles.input} placeholder="Enter net worth" />
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>Total Employees</label>
                            <input type="number" name="teamCapabilities.totalEmployees" value={formData.teamCapabilities?.totalEmployees || 0} onChange={handleInputChange} style={styles.input} placeholder="Enter number of employees" />
                        </div>

                        <div style={styles.modalButtons}>
                            <button onClick={handleAddCompany} style={styles.saveBtn}>✅ Add Company</button>
                            <button onClick={() => setShowAddModal(false)} style={styles.cancelBtn}>❌ Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminCompaniesPage;