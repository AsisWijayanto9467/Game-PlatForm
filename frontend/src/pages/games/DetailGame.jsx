import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Main from '../Layouts/Main';

export default function DetailGame() {
    const { slug } = useParams();
    const navigate = useNavigate();
    const [game, setGame] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchGameDetail();
    }, [slug]);

    const fetchGameDetail = async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await api.get(`/games/${slug}`);
            setGame(res.data);
        } catch (err) {
            console.log('Failed to fetch game detail:', err);
            setError(err.response?.data?.message || 'Game not found');
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <Main>
            <div className="container-fluid px-4 py-4">
                {/* Back Button */}
                <button 
                    className="btn btn-light btn-sm mb-3"
                    onClick={() => navigate('/games')}
                >
                    <i className="bi bi-arrow-left me-1"></i>
                    Back to Games
                </button>

                {/* Loading */}
                {loading && (
                    <div className="text-center py-5">
                        <div className="spinner-border text-secondary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                        <p className="text-muted mt-2">Loading game details...</p>
                    </div>
                )}

                {/* Error */}
                {error && !loading && (
                    <div className="text-center py-5">
                        <div className="bg-white rounded border p-5">
                            <i className="bi bi-exclamation-triangle text-muted" style={{ fontSize: '3rem' }}></i>
                            <h5 className="text-secondary mt-3">Game Not Found</h5>
                            <p className="text-muted">{error}</p>
                            <button 
                                className="btn btn-secondary btn-sm"
                                onClick={() => navigate('/games')}
                            >
                                Browse Games
                            </button>
                        </div>
                    </div>
                )}

                {/* Game Detail */}
                {game && !loading && (
                    <div className="row g-4">
                        {/* Left Column - Thumbnail */}
                        <div className="col-12 col-md-5">
                            <div className="bg-white rounded border p-3">
                                <div 
                                    className="bg-light rounded d-flex align-items-center justify-content-center mb-3"
                                    style={{ 
                                        height: '300px',
                                        overflow: 'hidden'
                                    }}
                                >
                                    {game.thumbnail ? (
                                        <img 
                                            src={`http://127.0.0.1:8000${game.thumbnail}`}
                                            alt={game.title}
                                            className="w-100 h-100"
                                            style={{ objectFit: 'contain' }}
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
                                        <i className="bi bi-controller text-secondary" style={{ fontSize: '5rem' }}></i>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Column - Game Info */}
                        <div className="col-12 col-md-7">
                            <div className="bg-white rounded border p-4">
                                {/* Title & Author */}
                                <h3 className="text-dark mb-1">{game.title}</h3>
                                <p className="text-muted mb-3">
                                    by <span className="fw-medium">{game.author}</span>
                                </p>

                                {/* Stats */}
                                <div className="d-flex gap-4 mb-4 pb-3 border-bottom">
                                    <div className="text-center">
                                        <div className="text-warning h4 mb-0">
                                            <i className="bi bi-star-fill me-1"></i>
                                            {game.scoreCount}
                                        </div>
                                        <small className="text-muted">Scores</small>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-secondary h5 mb-0">
                                            <i className="bi bi-calendar-check me-1"></i>
                                        </div>
                                        <small className="text-muted">
                                            {formatDate(game.uploadTimestamp)}
                                        </small>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-secondary h5 mb-0">
                                            <i className="bi bi-folder me-1"></i>
                                        </div>
                                        <small className="text-muted">Game</small>
                                    </div>
                                </div>

                                {/* Description */}
                                <div className="mb-4">
                                    <h6 className="text-secondary mb-2">Description</h6>
                                    <p className="text-muted" style={{ lineHeight: '1.6' }}>
                                        {game.description || 'No description available'}
                                    </p>
                                </div>

                                {/* Game Details */}
                                <div className="row g-3 mb-4">
                                    <div className="col-12">
                                        <div className="bg-light rounded p-3">
                                            <small className="text-muted d-block mb-1">Game Path</small>
                                            <code className="text-dark small">
                                                {game.gamePath || '-'}
                                            </code>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="bg-light rounded p-3">
                                            <small className="text-muted d-block mb-1">Author</small>
                                            <span 
                                                className="text-primary fw-medium"
                                                style={{ cursor: 'pointer' }}
                                                onClick={() => navigate(`/profile/${game.author}`)}
                                            >
                                                @{game.author}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="bg-light rounded p-3">
                                            <small className="text-muted d-block mb-1">Total Scores</small>
                                            <span className="fw-medium text-dark">{game.scoreCount}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="d-grid gap-2">
                                    {/* Play Button */}
                                    <a 
                                        href={`http://127.0.0.1:8000${game.gamePath}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn btn-success btn-lg"
                                    >
                                        <i className="bi bi-play-fill me-2"></i>
                                        Play Game
                                    </a>

                                    {/* View Scores & Submit Button */}
                                    <button
                                        className="btn btn-secondary text-white btn-lg"
                                        onClick={() => navigate(`/games/${slug}/scores`)}
                                    >
                                        <i className="bi bi-trophy me-2"></i>
                                        View Scores & Submit
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Main>
    );
}