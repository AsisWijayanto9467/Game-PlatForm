// src/pages/Admin/ListUser.js
import React, { useEffect, useState } from 'react'
import Main from '../Layouts/Main'
import api from '../../services/api';

export default function ListUser() {
    const [loading, setLoading] = useState(true);
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalElements, setTotalElements] = useState(0);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const perPage = 10;

    const fetchData = async (page = 1, searchTerm = '') => {
        try {
            setLoading(true);
            const res = await api.get("/users", {
                params: {
                    search: searchTerm,
                    page: page,
                    limit: perPage
                }
            });

            setUsers(res.data.content);
            setTotalPages(res.data.totalPages);
            setTotalElements(res.data.totalElements);
            setCurrentPage(res.data.currentPage);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchData(currentPage, search);
    }, [currentPage]);

    const handleSearch = (e) => {
        e.preventDefault();
        setCurrentPage(1);
        fetchData(1, search);
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    const openCreateModal = () => {
        setEditMode(false);
        setSelectedUser(null);
        setFormData({ username: '', password: '' });
        setError('');
        setShowModal(true);
    };

    const openEditModal = (user) => {
        setEditMode(true);
        setSelectedUser(user);
        setFormData({ username: user.username, password: '' });
        setError('');
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            if (editMode) {
                await api.put(`/users/${selectedUser.id}`, formData);
            } else {
                await api.post('/users', formData);
            }
            setShowModal(false);
            fetchData(currentPage, search);
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        
        try {
            await api.delete(`/users/${id}`);
            fetchData(currentPage, search);
        } catch (err) {
            console.log(err);
            alert('Failed to delete user');
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getPaginationNumbers = () => {
        const pages = [];
        const maxVisible = 5;
        
        if (totalPages <= maxVisible) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            if (currentPage <= 3) {
                for (let i = 1; i <= 5; i++) {
                    pages.push(i);
                }
            } else if (currentPage >= totalPages - 2) {
                for (let i = totalPages - 4; i <= totalPages; i++) {
                    pages.push(i);
                }
            } else {
                for (let i = currentPage - 2; i <= currentPage + 2; i++) {
                    pages.push(i);
                }
            }
        }
        
        return pages;
    };

    return (
        <Main>
            <div className="container container-fluid px-4 py-4">
                {/* Header */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h4 className="mb-1 text-secondary">Users List</h4>
                        <small className="text-muted">
                            Total: {totalElements} user{totalElements !== 1 ? 's' : ''}
                        </small>
                    </div>
                    
                    <div className="d-flex gap-2">
                        <form onSubmit={handleSearch} className="d-flex gap-2">
                            <input
                                type="text"
                                className="form-control form-control-sm"
                                placeholder="Search username..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                style={{ width: '200px' }}
                            />
                            <button type="submit" className="btn btn-secondary btn-sm">
                                Search
                            </button>
                            {search && (
                                <button 
                                    type="button" 
                                    className="btn btn-light btn-sm"
                                    onClick={() => {
                                        setSearch('');
                                        setCurrentPage(1);
                                        fetchData(1, '');
                                    }}
                                >
                                    Clear
                                </button>
                            )}
                        </form>
                        <button className="btn btn-success btn-sm" onClick={openCreateModal}>
                            + Add User
                        </button>
                    </div>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-5">
                        <div className="spinner-border text-secondary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                        <p className="text-muted mt-2">Loading users...</p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && users.length === 0 && (
                    <div className="text-center py-5 bg-white rounded border">
                        <p className="text-muted mb-0">No users found</p>
                    </div>
                )}

                {/* Table */}
                {!loading && users.length > 0 && (
                    <>
                        <div className="bg-white rounded border">
                            <table className="table table-hover mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th className="text-secondary" style={{ fontSize: '0.85rem' }}>#</th>
                                        <th className="text-secondary" style={{ fontSize: '0.85rem' }}>Username</th>
                                        <th className="text-secondary" style={{ fontSize: '0.85rem' }}>Last Login</th>
                                        <th className="text-secondary" style={{ fontSize: '0.85rem' }}>Created At</th>
                                        <th className="text-secondary" style={{ fontSize: '0.85rem' }}>Updated At</th>
                                        <th className="text-secondary" style={{ fontSize: '0.85rem' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((user, idx) => (
                                        <tr key={user.id}>
                                            <td className="text-muted small">
                                                {(currentPage - 1) * perPage + idx + 1}
                                            </td>
                                            <td>
                                                <span className="fw-medium text-dark">{user.username}</span>
                                            </td>
                                            <td className="small text-muted">
                                                {formatDate(user.last_login_at)}
                                            </td>
                                            <td className="small text-muted">
                                                {formatDate(user.created_at)}
                                            </td>
                                            <td className="small text-muted">
                                                {formatDate(user.updated_at)}
                                            </td>
                                            <td>
                                                <button 
                                                    className="btn btn-outline-secondary btn-sm me-1"
                                                    onClick={() => openEditModal(user)}
                                                >
                                                    Edit
                                                </button>
                                                <button 
                                                    className="btn btn-outline-danger btn-sm"
                                                    onClick={() => handleDelete(user.id)}
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="d-flex justify-content-between align-items-center mt-3">
                                <small className="text-muted">
                                    Page {currentPage} of {totalPages}
                                </small>
                                <nav>
                                    <ul className="pagination pagination-sm mb-0">
                                        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                            <button 
                                                className="page-link text-secondary" 
                                                onClick={() => handlePageChange(currentPage - 1)}
                                            >
                                                Previous
                                            </button>
                                        </li>
                                        
                                        {getPaginationNumbers().map((page) => (
                                            <li 
                                                key={page} 
                                                className={`page-item ${currentPage === page ? 'active' : ''}`}
                                            >
                                                <button 
                                                    className="page-link"
                                                    onClick={() => handlePageChange(page)}
                                                >
                                                    {page}
                                                </button>
                                            </li>
                                        ))}
                                        
                                        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                            <button 
                                                className="page-link text-secondary"
                                                onClick={() => handlePageChange(currentPage + 1)}
                                            >
                                                Next
                                            </button>
                                        </li>
                                    </ul>
                                </nav>
                            </div>
                        )}
                    </>
                )}

                {/* Modal Create/Edit */}
                {showModal && (
                    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                        <div className="modal-dialog">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title text-secondary">
                                        {editMode ? 'Edit User' : 'Add New User'}
                                    </h5>
                                    <button 
                                        type="button" 
                                        className="btn-close" 
                                        onClick={() => setShowModal(false)}
                                    ></button>
                                </div>
                                <form onSubmit={handleSubmit}>
                                    <div className="modal-body">
                                        {error && (
                                            <div className="alert alert-danger py-2">{error}</div>
                                        )}
                                        <div className="mb-3">
                                            <label className="form-label text-secondary small">Username</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={formData.username}
                                                onChange={(e) => setFormData({...formData, username: e.target.value})}
                                                required
                                                minLength={4}
                                                maxLength={60}
                                            />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label text-secondary small">
                                                Password {editMode && '(leave blank to keep current)'}
                                            </label>
                                            <input
                                                type="password"
                                                className="form-control"
                                                value={formData.password}
                                                onChange={(e) => setFormData({...formData, password: e.target.value})}
                                                {...(!editMode && { required: true })}
                                                minLength={5}
                                                maxLength={20}
                                            />
                                        </div>
                                    </div>
                                    <div className="modal-footer">
                                        <button 
                                            type="button" 
                                            className="btn btn-light btn-sm" 
                                            onClick={() => setShowModal(false)}
                                        >
                                            Cancel
                                        </button>
                                        <button type="submit" className="btn btn-secondary btn-sm">
                                            {editMode ? 'Update' : 'Create'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Main>
    );
}