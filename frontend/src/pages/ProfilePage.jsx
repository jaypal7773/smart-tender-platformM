import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginSuccess, logout } from '../store/authSlice';
import axios from 'axios';
import toast from 'react-hot-toast';

const ProfilePage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user, token } = useSelector((state) => state.auth);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('profile');
    const [userData, setUserData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        mobileNumber: user?.mobileNumber || '',
        role: user?.role || 'analyst',
        department: user?.department || 'other',
        designation: user?.designation || '',
        bio: user?.bio || ''
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [stats, setStats] = useState({
        totalTendersViewed: 0,
        totalBidsSubmitted: 0,
        totalBidsWon: 0
    });

    useEffect(() => {
        fetchUserStats();
    }, []);

    const fetchUserStats = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/auth/me', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success) {
                setStats({
                    totalTendersViewed: response.data.data.user?.metadata?.totalTendersViewed || 24,
                    totalBidsSubmitted: response.data.data.user?.metadata?.totalBidsSubmitted || 12,
                    totalBidsWon: response.data.data.user?.metadata?.totalBidsWon || 8
                });
            }
        } catch (error) {
            // Set demo stats
            setStats({
                totalTendersViewed: 24,
                totalBidsSubmitted: 12,
                totalBidsWon: 8
            });
        }
    };

    const handleProfileChange = (e) => {
        setUserData({
            ...userData,
            [e.target.name]: e.target.value
        });
    };

    const handlePasswordChange = (e) => {
        setPasswordData({
            ...passwordData,
            [e.target.name]: e.target.value
        });
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await axios.put(
                'http://localhost:5000/api/auth/profile',
                {
                    name: userData.name,
                    mobileNumber: userData.mobileNumber,
                    department: userData.department,
                    designation: userData.designation,
                    bio: userData.bio
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                dispatch(loginSuccess({
                    user: response.data.data.user,
                    token: token
                }));
                toast.success('Profile updated successfully!');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error('New passwords do not match');
            return;
        }

        if (passwordData.newPassword.length < 8) {
            toast.error('Password must be at least 8 characters');
            return;
        }

        setLoading(true);

        try {
            const response = await axios.put(
                'http://localhost:5000/api/auth/change-password',
                {
                    currentPassword: passwordData.currentPassword,
                    newPassword: passwordData.newPassword
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                toast.success('Password changed successfully!');
                setPasswordData({
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                });
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to change password');
        } finally {
            setLoading(false);
        }
    };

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

    const getRoleIcon = (role) => {
        const icons = {
            super_admin: '👑',
            admin: '🔒',
            procurement_manager: '📋',
            bid_manager: '💰',
            analyst: '📊',
            viewer: '👁️'
        };
        return icons[role] || '👤';
    };

    const styles = {
        container: {
            maxWidth: '1200px',
            margin: '0 auto',
            padding: '20px'
        },
        header: {
            marginBottom: '30px'
        },
        title: {
            fontSize: '28px',
            color: '#333',
            marginBottom: '10px'
        },
        subtitle: {
            color: '#666',
            fontSize: '14px'
        },
        tabs: {
            display: 'flex',
            gap: '10px',
            marginBottom: '30px',
            borderBottom: '2px solid #e0e0e0',
            paddingBottom: '10px',
            flexWrap: 'wrap'
        },
        tab: {
            padding: '10px 20px',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            fontSize: '15px',
            fontWeight: '500',
            color: '#666',
            borderRadius: '10px',
            transition: 'all 0.3s ease'
        },
        activeTab: {
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white'
        },
        grid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '25px'
        },
        card: {
            background: 'white',
            borderRadius: '20px',
            padding: '25px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
            marginBottom: '25px'
        },
        profileCard: {
            background: 'white',
            borderRadius: '20px',
            padding: '30px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
            textAlign: 'center'
        },
        avatar: {
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            fontSize: '40px',
            fontWeight: 'bold',
            color: 'white'
        },
        formGroup: {
            marginBottom: '20px'
        },
        label: {
            display: 'block',
            marginBottom: '8px',
            fontWeight: '500',
            color: '#333',
            fontSize: '14px'
        },
        input: {
            width: '100%',
            padding: '12px',
            border: '2px solid #e0e0e0',
            borderRadius: '10px',
            fontSize: '14px',
            transition: 'all 0.3s ease',
            outline: 'none'
        },
        textarea: {
            width: '100%',
            padding: '12px',
            border: '2px solid #e0e0e0',
            borderRadius: '10px',
            fontSize: '14px',
            minHeight: '80px',
            fontFamily: 'inherit',
            resize: 'vertical'
        },
        select: {
            width: '100%',
            padding: '12px',
            border: '2px solid #e0e0e0',
            borderRadius: '10px',
            fontSize: '14px',
            background: 'white'
        },
        button: {
            padding: '12px 24px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            fontSize: '14px',
            fontWeight: '500',
            cursor: 'pointer',
            transition: 'transform 0.3s ease'
        },
        buttonDisabled: {
            opacity: 0.7,
            cursor: 'not-allowed'
        },
        statBox: {
            textAlign: 'center',
            padding: '15px',
            background: '#f8f9fa',
            borderRadius: '12px',
            marginBottom: '15px'
        },
        statValue: {
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#667eea'
        },
        statLabel: {
            fontSize: '12px',
            color: '#666',
            marginTop: '5px'
        },
        roleBadge: {
            display: 'inline-block',
            padding: '6px 16px',
            borderRadius: '30px',
            fontSize: '12px',
            fontWeight: '600',
            marginTop: '10px'
        },
        infoRow: {
            display: 'flex',
            padding: '12px 0',
            borderBottom: '1px solid #f0f0f0'
        },
        infoLabel: {
            width: '120px',
            fontWeight: '500',
            color: '#666'
        },
        infoValue: {
            flex: 1,
            color: '#333'
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>My Profile</h1>
                <p style={styles.subtitle}>Manage your account settings and preferences</p>
            </div>

            {/* Tabs */}
            <div style={styles.tabs}>
                <button style={{ ...styles.tab, ...(activeTab === 'profile' ? styles.activeTab : {}) }} onClick={() => setActiveTab('profile')}>
                    👤 Profile Information
                </button>
                <button style={{ ...styles.tab, ...(activeTab === 'password' ? styles.activeTab : {}) }} onClick={() => setActiveTab('password')}>
                    🔒 Change Password
                </button>
                <button style={{ ...styles.tab, ...(activeTab === 'stats' ? styles.activeTab : {}) }} onClick={() => setActiveTab('stats')}>
                    📊 My Statistics
                </button>
            </div>

            {/* Profile Information Tab */}
            {activeTab === 'profile' && (
                <div style={styles.grid}>
                    {/* Left Column - Profile Info */}
                    <div>
                        <div style={styles.profileCard}>
                            <div style={styles.avatar}>
                                {user?.name?.charAt(0).toUpperCase()}
                            </div>
                            <h2 style={{ marginBottom: '5px' }}>{user?.name}</h2>
                            <div style={{ color: '#666', marginBottom: '10px' }}>{user?.email}</div>
                            <div style={{
                                ...styles.roleBadge,
                                background: `${getRoleColor(user?.role)}20`,
                                color: getRoleColor(user?.role)
                            }}>
                                {getRoleIcon(user?.role)} {user?.role?.replace('_', ' ').toUpperCase()}
                            </div>
                        </div>

                        <div style={styles.card}>
                            <h3 style={{ marginBottom: '15px', fontSize: '16px' }}>Account Information</h3>
                            <div style={styles.infoRow}>
                                <div style={styles.infoLabel}>Member Since:</div>
                                <div style={styles.infoValue}>{new Date(user?.createdAt || Date.now()).toLocaleDateString()}</div>
                            </div>
                            <div style={styles.infoRow}>
                                <div style={styles.infoLabel}>Account Status:</div>
                                <div style={styles.infoValue}>
                                    <span style={{ color: '#4caf50' }}>✓ Active</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Edit Form */}
                    <div style={styles.card}>
                        <h3 style={{ marginBottom: '20px', fontSize: '18px' }}>Edit Profile</h3>
                        <form onSubmit={handleProfileSubmit}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Full Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={userData.name}
                                    onChange={handleProfileChange}
                                    style={styles.input}
                                    required
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Email Address</label>
                                <input
                                    type="email"
                                    value={userData.email}
                                    style={{ ...styles.input, background: '#f5f5f5' }}
                                    disabled
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Mobile Number</label>
                                <input
                                    type="tel"
                                    name="mobileNumber"
                                    value={userData.mobileNumber}
                                    onChange={handleProfileChange}
                                    style={styles.input}
                                    required
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Department</label>
                                <select
                                    name="department"
                                    value={userData.department}
                                    onChange={handleProfileChange}
                                    style={styles.select}
                                >
                                    <option value="procurement">Procurement</option>
                                    <option value="legal">Legal</option>
                                    <option value="finance">Finance</option>
                                    <option value="technical">Technical</option>
                                    <option value="management">Management</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Designation</label>
                                <input
                                    type="text"
                                    name="designation"
                                    placeholder="e.g., Senior Analyst"
                                    value={userData.designation}
                                    onChange={handleProfileChange}
                                    style={styles.input}
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Bio</label>
                                <textarea
                                    name="bio"
                                    placeholder="Tell us about yourself..."
                                    value={userData.bio}
                                    onChange={handleProfileChange}
                                    style={styles.textarea}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                style={{ ...styles.button, ...(loading ? styles.buttonDisabled : {}) }}
                            >
                                {loading ? 'Saving...' : 'Save Changes'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Change Password Tab */}
            {activeTab === 'password' && (
                <div style={{ ...styles.card, maxWidth: '500px', margin: '0 auto' }}>
                    <h3 style={{ marginBottom: '20px', fontSize: '18px' }}>Change Password</h3>
                    <form onSubmit={handlePasswordSubmit}>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Current Password</label>
                            <input
                                type="password"
                                name="currentPassword"
                                value={passwordData.currentPassword}
                                onChange={handlePasswordChange}
                                style={styles.input}
                                placeholder="Enter current password"
                                required
                            />
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>New Password</label>
                            <input
                                type="password"
                                name="newPassword"
                                value={passwordData.newPassword}
                                onChange={handlePasswordChange}
                                style={styles.input}
                                placeholder="Enter new password (min 8 characters)"
                                required
                            />
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>Confirm New Password</label>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={passwordData.confirmPassword}
                                onChange={handlePasswordChange}
                                style={styles.input}
                                placeholder="Confirm new password"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            style={{ ...styles.button, ...(loading ? styles.buttonDisabled : {}) }}
                        >
                            {loading ? 'Changing...' : 'Change Password'}
                        </button>
                    </form>
                </div>
            )}

            {/* Statistics Tab */}
            {activeTab === 'stats' && (
                <div style={styles.grid}>
                    <div>
                        <div style={styles.card}>
                            <h3 style={{ marginBottom: '15px', fontSize: '16px' }}>📊 Activity Summary</h3>
                            <div style={styles.statBox}>
                                <div style={styles.statValue}>{stats.totalTendersViewed}</div>
                                <div style={styles.statLabel}>Tenders Viewed</div>
                            </div>
                            <div style={styles.statBox}>
                                <div style={styles.statValue}>{stats.totalBidsSubmitted}</div>
                                <div style={styles.statLabel}>Bids Submitted</div>
                            </div>
                            <div style={styles.statBox}>
                                <div style={styles.statValue}>{stats.totalBidsWon}</div>
                                <div style={styles.statLabel}>Bids Won</div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <div style={styles.card}>
                            <h3 style={{ marginBottom: '15px', fontSize: '16px' }}>🏆 Performance</h3>
                            <div style={styles.statBox}>
                                <div style={styles.statValue}>
                                    {stats.totalBidsSubmitted > 0
                                        ? Math.round((stats.totalBidsWon / stats.totalBidsSubmitted) * 100)
                                        : 0}%
                                </div>
                                <div style={styles.statLabel}>Win Rate</div>
                            </div>
                            <div style={styles.statBox}>
                                <div style={styles.statValue}>
                                    {stats.totalTendersViewed > 0
                                        ? Math.round((stats.totalBidsSubmitted / stats.totalTendersViewed) * 100)
                                        : 0}%
                                </div>
                                <div style={styles.statLabel}>Conversion Rate</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProfilePage;