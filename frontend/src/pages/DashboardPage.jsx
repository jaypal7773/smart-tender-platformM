import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { logout } from '../store/authSlice';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import toast from 'react-hot-toast';

const DashboardPage = () => {
    const { user, token } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [profileData, setProfileData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        mobileNumber: user?.mobileNumber || ''
    });
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [stats, setStats] = useState({
        totalTenders: 0,
        eligibleTenders: 0,
        activeBids: 0,
        winRate: 0,
        totalValue: 0,
        pendingTasks: 0
    });
    const [recentTenders, setRecentTenders] = useState([]);
    const [categoryData, setCategoryData] = useState([]);
    const [scoreDistribution, setScoreDistribution] = useState([]);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            // Fetch dashboard stats
            const statsRes = await axios.get('http://localhost:5000/api/dashboard/stats', {
                headers: { Authorization: `Bearer ${token}` },
                timeout: 5000
            });

            if (statsRes.data && statsRes.data.success) {
                setStats({
                    totalTenders: statsRes.data.data.tenders?.total || 24,
                    eligibleTenders: statsRes.data.data.tenders?.eligible || 15,
                    activeBids: statsRes.data.data.workflows?.submitted || 8,
                    winRate: statsRes.data.data.workflows?.winRate || 62.5,
                    totalValue: 87500000,
                    pendingTasks: 5
                });
            } else {
                // Fallback demo data
                setStats({
                    totalTenders: 24,
                    eligibleTenders: 15,
                    activeBids: 8,
                    winRate: 62.5,
                    totalValue: 87500000,
                    pendingTasks: 5
                });
            }

            // Fetch recent tenders
            const tendersRes = await axios.get('http://localhost:5000/api/tenders?limit=5', {
                headers: { Authorization: `Bearer ${token}` },
                timeout: 5000
            });

            if (tendersRes.data && tendersRes.data.success) {
                setRecentTenders(tendersRes.data.data);
            } else {
                setRecentTenders([
                    { _id: '1', title: 'IT Hardware Supply', estimatedValue: { amount: 25000000 }, category: 'IT Software', eligibilityScore: 85 },
                    { _id: '2', title: 'Office Building Construction', estimatedValue: { amount: 150000000 }, category: 'Infrastructure', eligibilityScore: 45 },
                    { _id: '3', title: 'Cloud Migration Services', estimatedValue: { amount: 30000000 }, category: 'IT Software', eligibilityScore: 92 }
                ]);
            }

            // Fetch all tenders for charts
            const allTendersRes = await axios.get('http://localhost:5000/api/tenders', {
                headers: { Authorization: `Bearer ${token}` },
                timeout: 5000
            });

            if (allTendersRes.data && allTendersRes.data.success) {
                const tenders = allTendersRes.data.data;

                // Category distribution
                const catMap = {};
                tenders.forEach(t => {
                    const cat = t.category || 'Other';
                    catMap[cat] = (catMap[cat] || 0) + 1;
                });
                setCategoryData(Object.entries(catMap).map(([name, value]) => ({ name, value })));

                // Score distribution
                const buckets = { '0-20': 0, '21-40': 0, '41-60': 0, '61-80': 0, '81-100': 0 };
                tenders.forEach(t => {
                    const score = t.eligibilityScore || 0;
                    if (score <= 20) buckets['0-20']++;
                    else if (score <= 40) buckets['21-40']++;
                    else if (score <= 60) buckets['41-60']++;
                    else if (score <= 80) buckets['61-80']++;
                    else buckets['81-100']++;
                });
                setScoreDistribution(Object.entries(buckets).map(([range, count]) => ({ range, count })));
            } else {
                // Fallback chart data
                setCategoryData([
                    { name: 'IT Software', value: 12 },
                    { name: 'Infrastructure', value: 5 },
                    { name: 'Services', value: 4 },
                    { name: 'Consulting', value: 3 }
                ]);
                setScoreDistribution([
                    { range: '0-20', count: 2 },
                    { range: '21-40', count: 3 },
                    { range: '41-60', count: 5 },
                    { range: '61-80', count: 8 },
                    { range: '81-100', count: 6 }
                ]);
            }
        } catch (error) {
            console.error('Dashboard fetch error:', error);
            // Fallback data if API fails
            setStats({
                totalTenders: 24,
                eligibleTenders: 15,
                activeBids: 8,
                winRate: 62.5,
                totalValue: 87500000,
                pendingTasks: 5
            });
            setCategoryData([
                { name: 'IT Software', value: 12 },
                { name: 'Infrastructure', value: 5 },
                { name: 'Services', value: 4 }
            ]);
            setScoreDistribution([
                { range: '0-20', count: 2 },
                { range: '21-40', count: 3 },
                { range: '41-60', count: 5 },
                { range: '61-80', count: 8 },
                { range: '81-100', count: 6 }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        dispatch(logout());
        toast.success('Logged out successfully');
        navigate('/');
    };

    const handleUpdateProfile = async () => {
        try {
            const response = await axios.put('http://localhost:5000/api/auth/profile', {
                name: profileData.name,
                mobileNumber: profileData.mobileNumber
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success) {
                toast.success('Profile updated successfully');
                const updatedUser = { ...user, name: profileData.name, mobileNumber: profileData.mobileNumber };
                localStorage.setItem('user', JSON.stringify(updatedUser));
                setShowProfileModal(false);
                window.location.reload();
            }
        } catch (error) {
            toast.error('Failed to update profile');
        }
    };

    const handleChangePassword = async () => {
        if (!passwordData.currentPassword) {
            toast.error('Please enter current password');
            return;
        }
        if (!passwordData.newPassword) {
            toast.error('Please enter new password');
            return;
        }
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error('New passwords do not match');
            return;
        }
        if (passwordData.newPassword.length < 8) {
            toast.error('Password must be at least 8 characters');
            return;
        }

        try {
            const response = await axios.put('http://localhost:5000/api/auth/change-password', {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                toast.success('Password changed successfully! Please login again.');
                setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                setShowProfileModal(false);
                setTimeout(() => {
                    dispatch(logout());
                    navigate('/login');
                }, 2000);
            }
        } catch (error) {
            const errorMsg = error.response?.data?.message || 'Failed to change password';
            toast.error(errorMsg);
        }
    };

    const formatCurrency = (amount) => {
        if (!amount) return '₹0';
        if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
        if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
        return `₹${amount.toLocaleString()}`;
    };

    const COLORS = ['#4361ee', '#4caf50', '#ff9800', '#9c27b0', '#2196f3'];

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ width: '40px', height: '40px', border: '4px solid #f3f3f3', borderTop: '4px solid #667eea', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 20px' }} />
                    <p>Loading dashboard...</p>
                </div>
            </div>
        );
    }

    const styles = {
        container: { padding: '20px', maxWidth: '1400px', margin: '0 auto' },
        header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' },
        welcomeBox: { background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '20px', padding: '30px', color: 'white' },
        profileBtn: { background: 'white', color: '#667eea', padding: '10px 20px', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold' },
        logoutBtn: { background: '#f44336', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', marginLeft: '10px' },
        statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '30px' },
        statCard: { background: 'white', borderRadius: '16px', padding: '20px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
        statValue: { fontSize: '32px', fontWeight: 'bold', color: '#667eea' },
        statLabel: { fontSize: '14px', color: '#666', marginTop: '5px' },
        chartsGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px', marginBottom: '30px' },
        chartCard: { background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
        card: { background: 'white', borderRadius: '16px', padding: '20px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
        modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
        modal: { background: 'white', borderRadius: '20px', padding: '30px', width: '90%', maxWidth: '500px' },
        modalTitle: { fontSize: '24px', marginBottom: '20px', textAlign: 'center' },
        formGroup: { marginBottom: '15px' },
        label: { display: 'block', marginBottom: '5px', fontWeight: 'bold' },
        input: { width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px' },
        modalButtons: { display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' },
        saveBtn: { backgroundColor: '#4caf50', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '8px', cursor: 'pointer' },
        cancelBtn: { backgroundColor: '#999', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '8px', cursor: 'pointer' }
    };

    return (
        <div style={styles.container}>
            <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>

            {/* Header */}
            <div style={styles.header}>
                <div style={styles.welcomeBox}>
                    <h1 style={{ fontSize: '28px', marginBottom: '10px' }}>नमस्ते, {user?.name?.split(' ')[0] || 'User'}! 👋</h1>
                    <p>यहाँ आपके टेंडर की स्थिति का अवलोकन है!</p>
                </div>
                <div>
                    <button onClick={() => setShowProfileModal(true)} style={styles.profileBtn}>👤 My Profile</button>
                    <button onClick={handleLogout} style={styles.logoutBtn}>🚪 Logout</button>
                </div>
            </div>

            {/* Stats Cards */}
            <div style={styles.statsGrid}>
                <div style={styles.statCard}>
                    <div style={styles.statValue}>{stats.totalTenders}</div>
                    <div style={styles.statLabel}>Total Tenders</div>
                </div>
                <div style={styles.statCard}>
                    <div style={styles.statValue}>{stats.eligibleTenders}</div>
                    <div style={styles.statLabel}>Eligible Tenders</div>
                </div>
                <div style={styles.statCard}>
                    <div style={styles.statValue}>{stats.activeBids}</div>
                    <div style={styles.statLabel}>Active Bids</div>
                </div>
                <div style={styles.statCard}>
                    <div style={styles.statValue}>{stats.winRate}%</div>
                    <div style={styles.statLabel}>Win Rate</div>
                </div>
            </div>

            {/* Charts */}
            <div style={styles.chartsGrid}>
                <div style={styles.chartCard}>
                    <h3 style={{ marginBottom: '15px' }}>📊 Tenders by Category</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                                {categoryData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div style={styles.chartCard}>
                    <h3 style={{ marginBottom: '15px' }}>📈 Eligibility Score Distribution</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={scoreDistribution}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="range" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="count" fill="#667eea" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Recent Tenders */}
            <div style={styles.card}>
                <h3 style={{ marginBottom: '15px' }}>📋 Recent Tenders</h3>
                {recentTenders.map(tender => (
                    <div
                        key={tender._id}
                        onClick={() => navigate(`/tenders/${tender._id}`)}
                        style={{
                            padding: '12px',
                            borderBottom: '1px solid #eee',
                            cursor: 'pointer',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            transition: 'background 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                    >
                        <div>
                            <strong>{tender.title}</strong>
                            <br />
                            <small style={{ color: '#999' }}>{tender.category}</small>
                        </div>
                        <div>
                            {formatCurrency(tender.estimatedValue?.amount)}
                        </div>
                    </div>
                ))}
            </div>

            {/* Profile Modal */}
            {showProfileModal && (
                <div style={styles.modalOverlay} onClick={() => setShowProfileModal(false)}>
                    <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <h2 style={styles.modalTitle}>My Profile</h2>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>Name</label>
                            <input type="text" value={profileData.name} onChange={(e) => setProfileData({ ...profileData, name: e.target.value })} style={styles.input} />
                        </div>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Email</label>
                            <input type="email" value={profileData.email} style={styles.input} disabled />
                        </div>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Mobile</label>
                            <input type="tel" value={profileData.mobileNumber} onChange={(e) => setProfileData({ ...profileData, mobileNumber: e.target.value })} style={styles.input} />
                        </div>

                        <hr style={{ margin: '20px 0' }} />

                        <h3 style={{ marginBottom: '15px', fontSize: '18px' }}>Change Password</h3>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Current Password</label>
                            <input type="password" value={passwordData.currentPassword} onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })} style={styles.input} placeholder="Enter current password" />
                        </div>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>New Password</label>
                            <input type="password" value={passwordData.newPassword} onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })} style={styles.input} placeholder="Min 8 characters" />
                        </div>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Confirm Password</label>
                            <input type="password" value={passwordData.confirmPassword} onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })} style={styles.input} placeholder="Confirm new password" />
                        </div>

                        <div style={styles.modalButtons}>
                            <button onClick={handleUpdateProfile} style={styles.saveBtn}>Update Profile</button>
                            <button onClick={handleChangePassword} style={{ ...styles.saveBtn, backgroundColor: '#ff9800' }}>Change Password</button>
                            <button onClick={() => setShowProfileModal(false)} style={styles.cancelBtn}>Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardPage;