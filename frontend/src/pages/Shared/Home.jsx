// src/pages/Home.js
import React, { useState, useEffect } from 'react';
import Main from '../Layouts/Main';
import api from '../../services/api';

export default function Home() {
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchUserInfo();
    }, []);

    const fetchUserInfo = async () => {
        try {
            setLoading(true);
            const response = await api.get('/auth/user-info');
            if (response.data.status === 'success') {
                setUserData(response.data.data);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch user info');
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getTimeAgo = (dateString) => {
        if (!dateString) return null;
        const now = new Date();
        const date = new Date(dateString);
        const diffMinutes = Math.floor((now - date) / (1000 * 60));
        
        if (diffMinutes < 1) return 'Just now';
        if (diffMinutes < 60) return `${diffMinutes} minutes ago`;
        const diffHours = Math.floor(diffMinutes / 60);
        if (diffHours < 24) return `${diffHours} hours ago`;
        const diffDays = Math.floor(diffHours / 24);
        return `${diffDays} days ago`;
    };

    return (
        <Main>
            <div className="container py-4 px-4">
                {/* Welcome Section */}
                <div className="row mb-4">
                    <div className="col-12">
                        <div className="bg-gradient rounded-4 p-4 shadow-lg"
                             style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                            <div className="d-flex align-items-center justify-content-between flex-wrap">
                                <div>
                                    <h2 className="mb-1 fw-bold">
                                        Welcome back, {userData?.username || '...'}
                                    </h2>
                                    <p className="mb-0 opacity-75">
                                        Here's your account information
                                    </p>
                                </div>
                                <div className="bg-white bg-opacity-25 rounded-circle p-3 d-none d-sm-block">
                                    <i className="bi bi-person-check-fill text-white fs-3"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="row mb-4">
                        <div className="col-12">
                            <div className="card border-0 shadow-sm rounded-4">
                                <div className="card-body p-4 text-center">
                                    <div className="spinner-border text-primary mb-3" role="status">
                                        <span className="visually-hidden">Loading...</span>
                                    </div>
                                    <p className="text-muted mb-0">Loading your information...</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="row mb-4">
                        <div className="col-12">
                            <div className="card border-0 shadow-sm rounded-4 border-start border-danger border-3">
                                <div className="card-body p-4">
                                    <div className="d-flex align-items-center gap-3">
                                        <i className="bi bi-exclamation-triangle-fill text-danger fs-3"></i>
                                        <div>
                                            <h6 className="mb-1 text-danger">Error Loading Data</h6>
                                            <p className="mb-0 text-muted">{error}</p>
                                            <button className="btn btn-sm btn-outline-danger mt-2" onClick={fetchUserInfo}>
                                                <i className="bi bi-arrow-clockwise me-1"></i> Try Again
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* User Info Cards */}
                {userData && (
                    <div className="row g-3">
                        {/* Main Info Card */}
                        <div className="col-lg-8">
                            <div className="card border-0 shadow-sm rounded-4 h-100">
                                <div className="card-header bg-white border-0 rounded-top-4 pt-3 px-4">
                                    <h5 className="card-title mb-0 d-flex align-items-center gap-2">
                                        <i className="bi bi-shield-lock-fill text-primary"></i>
                                        Account Information
                                    </h5>
                                </div>
                                <div className="card-body p-4">
                                    <div className="row g-3">
                                        <div className="col-sm-6">
                                            <div className="bg-light rounded-3 p-3">
                                                <small className="text-muted d-block mb-1">
                                                    <i className="bi bi-person me-1"></i> Username
                                                </small>
                                                <span className="fw-semibold fs-6 text-dark">
                                                    {userData.username}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="col-sm-6">
                                            <div className="bg-light rounded-3 p-3">
                                                <small className="text-muted d-block mb-1">
                                                    <i className="bi bi-person-badge me-1"></i> Role
                                                </small>
                                                <span className={`badge rounded-pill fs-6 ${
                                                    userData.role === 'Administrator' 
                                                        ? 'bg-warning bg-opacity-10 text-warning'
                                                        : 'bg-info bg-opacity-10 text-info'
                                                }`}>
                                                    {userData.role}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="col-sm-6">
                                            <div className="bg-light rounded-3 p-3">
                                                <small className="text-muted d-block mb-1">
                                                    <i className="bi bi-calendar-check me-1"></i> Member Since
                                                </small>
                                                <span className="fw-semibold text-dark">
                                                    {formatDate(userData.created_at)}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="col-sm-6">
                                            <div className="bg-light rounded-3 p-3">
                                                <small className="text-muted d-block mb-1">
                                                    <i className="bi bi-clock-history me-1"></i> Last Login
                                                </small>
                                                <div>
                                                    <span className="fw-semibold text-dark">
                                                        {formatDate(userData.last_login_at)}
                                                    </span>
                                                    {userData.last_login_at && (
                                                        <span className="badge bg-success bg-opacity-10 text-success ms-2">
                                                            {getTimeAgo(userData.last_login_at)}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-12">
                                            <div className="bg-light rounded-3 p-3">
                                                <small className="text-muted d-block mb-1">
                                                    <i className="bi bi-fingerprint me-1"></i> User ID
                                                </small>
                                                <code className="text-dark">{userData.id}</code>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Status Card */}
                        <div className="col-lg-4">
                            <div className="card border-0 shadow-sm rounded-4 h-100 bg-success bg-opacity-10">
                                <div className="card-body p-4 text-center d-flex flex-column justify-content-center">
                                    <div className="mb-3">
                                        <div className="bg-success rounded-circle d-inline-flex align-items-center justify-content-center p-3">
                                            <i className="bi bi-check-lg text-white fs-3"></i>
                                        </div>
                                    </div>
                                    <h5 className="text-success mb-2">Account Active</h5>
                                    <p className="text-muted mb-0 small">
                                        Your account is active and verified. You have full access to all features.
                                    </p>
                                    
                                    <hr className="my-3" />
                                    
                                    <div className="text-start">
                                        <small className="text-muted d-block mb-2">Quick Info</small>
                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                            <span className="small text-muted">
                                                <i className="bi bi-dot text-success"></i> Status
                                            </span>
                                            <span className="badge bg-success rounded-pill">Online</span>
                                        </div>
                                        <div className="d-flex justify-content-between align-items-center">
                                            <span className="small text-muted">
                                                <i className="bi bi-dot text-success"></i> Authentication
                                            </span>
                                            <span className="badge bg-primary rounded-pill">Sanctum Token</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Main>
    );
}