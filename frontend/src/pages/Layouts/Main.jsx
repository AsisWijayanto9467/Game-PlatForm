// src/Layouts/Main.js
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../../services/api';

export default function Main({ children }) {
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = async () => {
        try {
            await api.post('/auth/signout');
        } catch (err) {
            console.log('Logout API error:', err);
        } finally {
            localStorage.clear();
            navigate('/', { replace: true });
        }
    };

    const isActive = (path) => {
        return location.pathname === path || location.pathname.startsWith(path + '/');
    };

    const userRole = localStorage.getItem('userRole');
    const username = localStorage.getItem('username');

    // Cek apakah user adalah admin
    const isAdmin = userRole === 'Administrator' || userRole === 'admin';
    // Cek apakah user adalah developer
    const isDeveloper = userRole === 'developer' || userRole === 'Developer';

    return (
        <div className="d-flex flex-column min-vh-100" style={{ backgroundColor: '#f5f5f5' }}>
            {/* Navbar */}
            <nav className="navbar navbar-expand-lg bg-white border-bottom shadow-sm sticky-top">
                <div className="container-fluid px-4 py-3">
                    <span className="navbar-brand text-secondary fw-bold" style={{ fontSize: '1.1rem' }}>
                        LKS Games
                    </span>

                    <button 
                        className="navbar-toggler border-0"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#navbarNav"
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div className="collapse navbar-collapse" id="navbarNav">
                        <div className="navbar-nav me-auto">
                            <button 
                                className={`btn me-1 ${isActive('/home') ? 'btn-secondary text-white' : 'btn-light text-secondary'}`}
                                onClick={() => navigate('/home')}
                            >
                                Home
                            </button>
                            
                            <button 
                                className={`btn me-1 ${isActive('/games') ? 'btn-secondary text-white' : 'btn-light text-secondary'}`}
                                onClick={() => navigate('/games')}
                            >
                                Discover Games
                            </button>
                            
                            {/* Manage Games Button - Only for developers */}
                            {isDeveloper && (
                                <button 
                                    className={`btn me-1 ${isActive('/manage-games') ? 'btn-secondary text-white' : 'btn-light text-secondary'}`}
                                    onClick={() => navigate('/manage-games')}
                                >
                                    Manage Games
                                </button>
                            )}
                            
                            {isAdmin && (
                                <>
                                    <button 
                                        className={`btn me-1 ${isActive('/admin/users') ? 'btn-secondary text-white' : 'btn-light text-secondary'}`}
                                        onClick={() => navigate('/admin/users')}
                                    >
                                        Users
                                    </button>
                                    <button 
                                        className={`btn me-1 ${isActive('/admin/list') ? 'btn-secondary text-white' : 'btn-light text-secondary'}`}
                                        onClick={() => navigate('/admin/list')}
                                    >
                                        Admins
                                    </button>
                                    <button 
                                        className={`btn me-1 ${isActive('/admin/reports') ? 'btn-secondary text-white' : 'btn-light text-secondary'}`}
                                        onClick={() => navigate('/admin/reports')}
                                    >
                                        Reports
                                    </button>
                                </>
                            )}
                            
                        </div>

                        <div className="d-flex align-items-center gap-2">
                            {/* Profile Button - HANYA tampil jika BUKAN admin */}
                            {username && !isAdmin && (
                                <button 
                                    className={`btn me-1 ${isActive(`/profile/${username}`) ? 'btn-secondary text-white' : 'btn-outline-secondary'}`}
                                    onClick={() => navigate(`/profile/${username}`)}
                                >
                                    <i className="bi bi-person me-1"></i>
                                    Profile
                                </button>
                            )}
                            
                            <button 
                                className="btn btn-outline-danger"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="flex-grow-1">
                {children}
            </main>

        </div>
    );
}