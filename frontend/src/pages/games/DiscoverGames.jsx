// src/pages/games/DiscoverGames.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Main from '../Layouts/Main';
import api from '../../services/api';

export default function DiscoverGames() {
    const navigate = useNavigate();
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [size] = useState(12);
    const [sortBy, setSortBy] = useState('title');
    const [sortDir, setSortDir] = useState('asc');

    const fetchGames = async () => {
        try {
            setLoading(true);
            const res = await api.get('/games', {
                params: {
                    page: page,
                    size: size,
                    sortBy: sortBy,
                    sortDir: sortDir
                }
            });
            setGames(res.data.content);
            setTotalElements(res.data.totalElements);
        } catch (err) {
            console.log('Failed to fetch games:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGames();
    }, [page, sortBy, sortDir]);

    const totalPages = Math.ceil(totalElements / size);

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const handleSort = (field) => {
        if (sortBy === field) {
            setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(field);
            setSortDir('asc');
        }
        setPage(0);
    };

    const getSortIcon = (field) => {
        if (sortBy !== field) return '↕';
        return sortDir === 'asc' ? '↑' : '↓';
    };

    return (
        <Main>
            <div className="container-fluid px-4 py-4">
                {/* Header */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h4 className="mb-1 text-secondary">Discover Games</h4>
                        <small className="text-muted">
                            {totalElements} game{totalElements !== 1 ? 's' : ''} available
                        </small>
                    </div>
                    
                    {/* Sort Buttons */}
                    <div className="d-flex gap-2">
                        <div className="btn-group btn-group-sm">
                            <button 
                                className={`btn ${sortBy === 'title' ? 'btn-secondary text-white' : 'btn-light text-secondary'}`}
                                onClick={() => handleSort('title')}
                            >
                                Title {getSortIcon('title')}
                            </button>
                            <button 
                                className={`btn ${sortBy === 'uploaddate' ? 'btn-secondary text-white' : 'btn-light text-secondary'}`}
                                onClick={() => handleSort('uploaddate')}
                            >
                                Upload Date {getSortIcon('uploaddate')}
                            </button>
                            <button 
                                className={`btn ${sortBy === 'popular' ? 'btn-secondary text-white' : 'btn-light text-secondary'}`}
                                onClick={() => handleSort('popular')}
                            >
                                Popular {getSortIcon('popular')}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="text-center py-5">
                        <div className="spinner-border text-secondary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                        <p className="text-muted mt-2">Loading games...</p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && games.length === 0 && (
                    <div className="text-center py-5 bg-white rounded border">
                        <p className="text-muted mb-0">No games found</p>
                    </div>
                )}

                {/* Game Cards Grid */}
                {!loading && games.length > 0 && (
                    <>
                        <div className="row g-3">
                            {games.map((game) => (
                                <div key={game.slug} className="col-12 col-sm-6 col-md-4 col-lg-3">
                                    <div 
                                        className="card h-100 border-0 shadow-sm cursor-pointer"
                                        style={{ cursor: 'pointer' }}
                                        onClick={() => navigate(`/games/${game.slug}`)}
                                    >
                                        {/* Thumbnail */}
                                        <div 
                                            className="card-img-top bg-light d-flex align-items-center justify-content-center"
                                            style={{ 
                                                height: '160px',
                                                backgroundColor: '#e9ecef',
                                                overflow: 'hidden'
                                            }}
                                        >
                                            {game.thumbnail ? (
                                                <img 
                                                    src={`http://127.0.0.1:8000${game.thumbnail}`}
                                                    alt={game.title}
                                                    className="w-100 h-100"
                                                    style={{ objectFit: 'cover' }}
                                                    onError={(e) => {
                                                        e.target.style.display = 'none';
                                                        e.target.nextSibling.style.display = 'flex';
                                                    }}
                                                />
                                            ) : null}
                                            <div 
                                                className="d-flex align-items-center justify-content-center w-100 h-100"
                                                style={{ display: game.thumbnail ? 'none' : 'flex' }}
                                            >
                                                <i className="bi bi-controller text-secondary" style={{ fontSize: '3rem' }}></i>
                                            </div>
                                        </div>
                                        
                                        {/* Card Body */}
                                        <div className="card-body">
                                            <h6 className="card-title text-dark mb-1" style={{ fontSize: '0.95rem' }}>
                                                {game.title}
                                            </h6>
                                            <p className="card-text text-muted small mb-2" 
                                               style={{ 
                                                   display: '-webkit-box',
                                                   WebkitLineClamp: 2,
                                                   WebkitBoxOrient: 'vertical',
                                                   overflow: 'hidden'
                                               }}>
                                                {game.description || 'No description'}
                                            </p>
                                        </div>
                                        
                                        {/* Card Footer */}
                                        <div className="card-footer bg-white border-0 pt-0">
                                            <div className="d-flex justify-content-between align-items-center">
                                                <small className="text-muted">
                                                    by {game.author}
                                                </small>
                                                <small className="text-muted">
                                                    <i className="bi bi-star-fill text-warning me-1" style={{ fontSize: '0.7rem' }}></i>
                                                    {game.scoreCount}
                                                </small>
                                            </div>
                                            <small className="text-muted d-block mt-1" style={{ fontSize: '0.75rem' }}>
                                                {formatDate(game.uploadTimestamp)}
                                            </small>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="d-flex justify-content-center mt-4">
                                <nav>
                                    <ul className="pagination pagination-sm">
                                        <li className={`page-item ${page === 0 ? 'disabled' : ''}`}>
                                            <button 
                                                className="page-link text-secondary"
                                                onClick={() => setPage(page - 1)}
                                            >
                                                Previous
                                            </button>
                                        </li>
                                        
                                        {[...Array(totalPages)].map((_, i) => {
                                            if (
                                                i === 0 || 
                                                i === totalPages - 1 || 
                                                (i >= page - 1 && i <= page + 1)
                                            ) {
                                                return (
                                                    <li key={i} className={`page-item ${page === i ? 'active' : ''}`}>
                                                        <button 
                                                            className="page-link"
                                                            onClick={() => setPage(i)}
                                                        >
                                                            {i + 1}
                                                        </button>
                                                    </li>
                                                );
                                            } else if (i === page - 2 || i === page + 2) {
                                                return <li key={i} className="page-item disabled"><span className="page-link">...</span></li>;
                                            }
                                            return null;
                                        })}
                                        
                                        <li className={`page-item ${page >= totalPages - 1 ? 'disabled' : ''}`}>
                                            <button 
                                                className="page-link text-secondary"
                                                onClick={() => setPage(page + 1)}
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