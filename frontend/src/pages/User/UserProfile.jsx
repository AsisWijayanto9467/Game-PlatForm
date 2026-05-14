// src/pages/User/UserProfile.js
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Main from '../Layouts/Main';

export default function UserProfile() {
    const { username } = useParams();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchProfile();
    }, [username]);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await api.get(`/users/${username}`);
            setProfile(res.data);
        } catch (err) {
            setError(err.response?.data?.message || 'User not found');
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const formatDateTime = (dateString) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getInitial = (name) => {
        return name ? name.charAt(0).toUpperCase() : '?';
    };

    return (
        <Main>
            <div className="container-fluid px-4 py-4">
                {/* Loading */}
                {loading && (
                    <div className="text-center py-5">
                        <div className="spinner-border text-secondary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                        <p className="text-muted mt-2">Loading profile...</p>
                    </div>
                )}

                {/* Error */}
                {error && !loading && (
                    <div className="text-center py-5">
                        <div className="bg-white rounded border p-5">
                            <i className="bi bi-person-x text-muted" style={{ fontSize: '3rem' }}></i>
                            <h5 className="text-secondary mt-3">User Not Found</h5>
                            <p className="text-muted">{error}</p>
                            <button 
                                className="btn btn-secondary btn-sm"
                                onClick={() => navigate('/home')}
                            >
                                Back to Home
                            </button>
                        </div>
                    </div>
                )}

                {/* Profile Content */}
                {profile && !loading && (
                    <>
                        {/* Profile Header */}
                        <div className="bg-white rounded border p-4 mb-4">
                            <div className="d-flex align-items-center gap-3">
                                <div 
                                    className="rounded-circle bg-secondary d-flex align-items-center justify-content-center flex-shrink-0"
                                    style={{ width: '64px', height: '64px' }}
                                >
                                    <span className="text-white fw-bold" style={{ fontSize: '1.8rem' }}>
                                        {getInitial(profile.username)}
                                    </span>
                                </div>
                                <div>
                                    <h4 className="mb-1 text-dark">@{profile.username}</h4>
                                    <div className="d-flex gap-3 text-muted small">
                                        <span>
                                            <i className="bi bi-calendar-check me-1"></i>
                                            Joined {formatDate(profile.registered_at)}
                                        </span>
                                        {profile.last_login_at && (
                                            <span>
                                                <i className="bi bi-clock-history me-1"></i>
                                                Last login {formatDate(profile.last_login_at)}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="row g-4">
                            {/* Authored Games (Left Column) */}
                            {profile.authoredGames && profile.authoredGames.length > 0 && (
                                <div className="col-12 col-lg-8">
                                    <div className="bg-white rounded border p-4">
                                        <h5 className="text-secondary mb-3">
                                            <i className="bi bi-controller me-2"></i>
                                            Authored Games ({profile.authoredGames.length})
                                        </h5>
                                        
                                        <div className="d-flex flex-column gap-3">
                                            {profile.authoredGames.map((game) => (
                                                <div 
                                                    key={game.slug}
                                                    className="d-flex gap-3 p-3 bg-light rounded cursor-pointer"
                                                    style={{ cursor: 'pointer' }}
                                                    onClick={() => navigate(`/games/${game.slug}`)}
                                                >
                                                    {/* Thumbnail */}
                                                    <div 
                                                        className="bg-white rounded flex-shrink-0 d-flex align-items-center justify-content-center"
                                                        style={{ width: '100px', height: '75px', overflow: 'hidden' }}
                                                    >
                                                        {game.thumbnail ? (
                                                            <img 
                                                                src={`http://127.0.0.1:8000${game.thumbnail}`}
                                                                alt={game.title}
                                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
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
                                                            <i className="bi bi-controller text-secondary fs-3"></i>
                                                        </div>
                                                    </div>

                                                    {/* Game Info */}
                                                    <div className="flex-grow-1 min-w-0">
                                                        <h6 className="mb-1 text-dark">{game.title}</h6>
                                                        <p className="text-muted small mb-2" 
                                                           style={{
                                                               display: '-webkit-box',
                                                               WebkitLineClamp: 2,
                                                               WebkitBoxOrient: 'vertical',
                                                               overflow: 'hidden'
                                                           }}>
                                                            {game.description || 'No description'}
                                                        </p>
                                                        <div className="d-flex gap-3 text-muted small">
                                                            <span>
                                                                <i className="bi bi-star-fill text-warning me-1" style={{ fontSize: '0.7rem' }}></i>
                                                                {game.scoreCount} scores
                                                            </span>
                                                            <span>
                                                                <i className="bi bi-clock me-1"></i>
                                                                {formatDateTime(game.uploadTimestamp)}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Arrow */}
                                                    <div className="d-flex align-items-center flex-shrink-0">
                                                        <i className="bi bi-chevron-right text-muted"></i>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Highscores (Right Column or Full Width) */}
                            <div className={`col-12 ${profile.authoredGames && profile.authoredGames.length > 0 ? 'col-lg-4' : 'col-lg-8'}`}>
                                <div className="bg-white rounded border p-4">
                                    <h5 className="text-secondary mb-3">
                                        <i className="bi bi-trophy me-2"></i>
                                        Highscores
                                    </h5>

                                    {profile.highscores && profile.highscores.length > 0 ? (
                                        <div className="d-flex flex-column gap-2">
                                            {profile.highscores.map((hs, idx) => (
                                                <div 
                                                    key={idx}
                                                    className="d-flex justify-content-between align-items-center p-2 bg-light rounded cursor-pointer"
                                                    style={{ cursor: 'pointer' }}
                                                    onClick={() => navigate(`/games/${hs.game.slug}`)}
                                                >
                                                    <div className="min-w-0">
                                                        <div className="text-dark small fw-medium text-truncate">
                                                            {hs.game.title}
                                                        </div>
                                                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                                                            {formatDateTime(hs.timestamp)}
                                                        </div>
                                                    </div>
                                                    <div className="text-end flex-shrink-0 ms-2">
                                                        <span className="fw-bold text-warning">
                                                            {hs.score.toLocaleString()}
                                                        </span>
                                                        <div style={{ fontSize: '0.7rem' }} className="text-muted">
                                                            points
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-4 text-muted">
                                            <i className="bi bi-emoji-neutral" style={{ fontSize: '2rem' }}></i>
                                            <p className="mt-2 mb-0 small">No highscores yet</p>
                                            <p className="small">Play some games to earn scores!</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* No Authored Games Message */}
                            {(!profile.authoredGames || profile.authoredGames.length === 0) && (
                                <div className="col-12">
                                    <div className="bg-white rounded border p-4 text-center text-muted">
                                        <i className="bi bi-journal-plus" style={{ fontSize: '2rem' }}></i>
                                        <p className="mt-2 mb-0">No authored games</p>
                                        <p className="small">This user hasn't created any games yet.</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </Main>
    );
}