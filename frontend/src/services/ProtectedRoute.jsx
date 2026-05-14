// src/components/ProtectedRoute.jsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

export default function ProtectedRoute({ allowedRoles = [] }) {
    const token = localStorage.getItem("token");
    const username = localStorage.getItem("username") || "";
    
    if (!token) {
        return <Navigate to="/" replace />;
    }

    let userRole = 'player'; 
    
    if (username.toLowerCase().includes('admin')) {
        userRole = 'admin';
    } else if (username.toLowerCase().includes('dev')) {
        userRole = 'developer';
    }

    localStorage.setItem("userRole", userRole);

    if (allowedRoles.length === 0) {
        return <Outlet />;
    }

    if (!allowedRoles.includes(userRole)) {
        return <Navigate to="/forbidden" replace />;
    }

    return <Outlet />;
}