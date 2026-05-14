// src/pages/Admin/ListAdmin.js
import React, { useEffect, useState } from 'react'
import api from '../../services/api';
import Main from '../Layouts/Main';

export default function ListAdmin() {
    const [loading, setLoading] = useState(true);
    const [admins, setAdmins] = useState([]);
    const [search, setSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalElements, setTotalElements] = useState(0);
    const perPage = 10;

    const fetchData = async (page = 1, searchTerm = '') => {
        try {
            setLoading(true);
            const res = await api.get("/admins", {
                params: {
                    search: searchTerm,
                    page: page,
                    limit: perPage
                }
            });

            setAdmins(res.data.content);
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

    // Generate pagination numbers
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
                        <h4 className="mb-1 text-secondary">Administrators List</h4>
                        <small className="text-muted">
                            Total: {totalElements} administrator{totalElements !== 1 ? 's' : ''}
                        </small>
                    </div>
                    
                    {/* Search Form */}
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
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-5">
                        <div className="spinner-border text-secondary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                        <p className="text-muted mt-2">Loading administrators...</p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && admins.length === 0 && (
                    <div className="text-center py-5 bg-white rounded border">
                        <p className="text-muted mb-0">No administrators found</p>
                    </div>
                )}

                {/* Table */}
                {!loading && admins.length > 0 && (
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
                                    </tr>
                                </thead>
                                <tbody>
                                    {admins.map((admin, idx) => (
                                        <tr key={admin.id}>
                                            <td className="text-muted small">
                                                {(currentPage - 1) * perPage + idx + 1}
                                            </td>
                                            <td>
                                                <span className="fw-medium text-dark">{admin.username}</span>
                                            </td>
                                            <td className="small text-muted">
                                                {formatDate(admin.last_login_at)}
                                            </td>
                                            <td className="small text-muted">
                                                {formatDate(admin.created_at)}
                                            </td>
                                            <td className="small text-muted">
                                                {formatDate(admin.updated_at)}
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
            </div>
        </Main>
    );
}