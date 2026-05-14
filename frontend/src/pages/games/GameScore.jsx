import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import Main from '../Layouts/Main';

export default function GameScore() {
    const navigate = useNavigate();
    const { slug } = useParams();
    
    const [game, setGame] = useState(null);
    const [scores, setScores] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    
    // Score form
    const [score, setScore] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState('');

    const username = localStorage.getItem('username');

    // Fetch game details and scores
    const fetchGameAndScores = async () => {
        try {
            setLoading(true);
            setError('');
            
            // Fetch game details
            const gameResponse = await api.get(`/games/${slug}`);
            setGame(gameResponse.data);
            
            // Fetch scores
            const scoresResponse = await api.get(`/games/${slug}/scores`);
            setScores(scoresResponse.data.scores || []);
        } catch (err) {
            console.error('Error fetching data:', err);
            setError('Failed to load game data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGameAndScores();
    }, [slug]);

    // Handle score submission
    const handleSubmitScore = async (e) => {
        e.preventDefault();
        
        // Validation
        const scoreValue = parseInt(score);
        if (!score || isNaN(scoreValue) || scoreValue < 0) {
            setFormError('Score must be a positive number');
            return;
        }
        
        try {
            setSubmitting(true);
            setError('');
            setSuccess('');
            setFormError('');
            
            await api.post(`/games/${slug}/score`, {
                score: scoreValue
            });
            
            setSuccess('Score submitted successfully!');
            setScore('');
            
            // Refresh scores
            const scoresResponse = await api.get(`/games/${slug}/scores`);
            setScores(scoresResponse.data.scores || []);
        } catch (err) {
            console.error('Error submitting score:', err);
            setError(err.response?.data?.message || 'Failed to submit score');
        } finally {
            setSubmitting(false);
        }
    };

    // Get player's best score
    const playerBestScore = scores.find(s => s.username === username);
    
    // Get top 10 scores
    const topScores = scores.slice(0, 10);
    
    // Find player's rank
    const playerRank = scores.findIndex(s => s.username === username) + 1;

    return (
        <Main>
            <div className="container-fluid px-4 py-4">
                {/* Back Button */}
                <button
                    className="btn btn-light text-secondary mb-3"
                    onClick={() => navigate(`/games/${slug}`)}
                >
                    <i className="bi bi-arrow-left me-2"></i>
                    Back to Game
                </button>

                {/* Alerts */}
                {error && (
                    <div className="alert alert-danger alert-dismissible fade show" role="alert">
                        {error}
                        <button type="button" className="btn-close" onClick={() => setError('')}></button>
                    </div>
                )}
                {success && (
                    <div className="alert alert-success alert-dismissible fade show" role="alert">
                        {success}
                        <button type="button" className="btn-close" onClick={() => setSuccess('')}></button>
                    </div>
                )}

                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-secondary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    </div>
                ) : game ? (
                    <div className="row g-4">
                        {/* Game Info & Submit Score */}
                        <div className="col-lg-5">
                            {/* Game Info Card */}
                            <div className="card shadow-sm mb-4">
                                <div className="card-body">
                                    <div className="d-flex align-items-center gap-3 mb-3">
                                        {game.thumbnail && (
                                            <img
                                                src={`http://127.0.0.1:8000${game.thumbnail}`}
                                                alt={game.title}
                                                className="rounded"
                                                style={{
                                                    width: '80px',
                                                    height: '80px',
                                                    objectFit: 'cover'
                                                }}
                                                onError={(e) => {
                                                    e.target.src = 'https://via.placeholder.com/80x80?text=Game';
                                                }}
                                            />
                                        )}
                                        <div>
                                            <h4 className="fw-bold text-secondary mb-1">{game.title}</h4>
                                            <p className="text-muted mb-1">by {game.author}</p>
                                            <span className="badge bg-secondary">
                                                <i className="bi bi-people me-1"></i>
                                                {game.scoreCount} scores
                                            </span>
                                        </div>
                                    </div>
                                    <p className="text-muted">{game.description}</p>
                                </div>
                            </div>

                            {/* Submit Score Card */}
                            <div className="card shadow-sm">
                                <div className="card-header bg-white">
                                    <h5 className="card-title mb-0 text-secondary">
                                        <i className="bi bi-trophy me-2"></i>
                                        Submit Your Score
                                    </h5>
                                </div>
                                <div className="card-body">
                                    {/* Player's Current Best */}
                                    {playerBestScore && (
                                        <div className="alert alert-info mb-3">
                                            <div className="d-flex justify-content-between align-items-center">
                                                <span>
                                                    <i className="bi bi-star-fill me-2"></i>
                                                    Your Best Score
                                                </span>
                                                <span className="fw-bold fs-5">{playerBestScore.score}</span>
                                            </div>
                                            {playerRank > 0 && (
                                                <small className="text-muted">
                                                    Rank: #{playerRank} of {scores.length} players
                                                </small>
                                            )}
                                        </div>
                                    )}

                                    <form onSubmit={handleSubmitScore}>
                                        <div className="mb-3">
                                            <label htmlFor="score" className="form-label text-secondary fw-medium">
                                                Your Score
                                            </label>
                                            <input
                                                type="number"
                                                className={`form-control form-control-lg ${formError ? 'is-invalid' : ''}`}
                                                id="score"
                                                value={score}
                                                onChange={(e) => {
                                                    setScore(e.target.value);
                                                    setFormError('');
                                                }}
                                                placeholder="Enter your score"
                                                min="0"
                                            />
                                            {formError && (
                                                <div className="invalid-feedback">{formError}</div>
                                            )}
                                        </div>

                                        <button
                                            type="submit"
                                            className="btn btn-secondary text-white w-100"
                                            disabled={submitting || !score}
                                        >
                                            {submitting ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                                    Submitting...
                                                </>
                                            ) : (
                                                <>
                                                    <i className="bi bi-send me-2"></i>
                                                    Submit Score
                                                </>
                                            )}
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>

                        {/* Leaderboard */}
                        <div className="col-lg-7">
                            <div className="card shadow-sm">
                                <div className="card-header bg-white">
                                    <h5 className="card-title mb-0 text-secondary">
                                        <i className="bi bi-list-ol me-2"></i>
                                        Leaderboard
                                    </h5>
                                </div>
                                <div className="card-body p-0">
                                    {scores.length === 0 ? (
                                        <div className="text-center py-5 text-muted">
                                            <i className="bi bi-trophy display-3 d-block mb-3"></i>
                                            <p>No scores yet. Be the first to submit!</p>
                                        </div>
                                    ) : (
                                        <div className="table-responsive">
                                            <table className="table table-hover mb-0">
                                                <thead className="table-light">
                                                    <tr>
                                                        <th className="ps-4" style={{ width: '80px' }}>Rank</th>
                                                        <th>Player</th>
                                                        <th className="text-end pe-4">Score</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {topScores.map((s, index) => (
                                                        <tr 
                                                            key={index}
                                                            className={s.username === username ? 'table-active fw-medium' : ''}
                                                        >
                                                            <td className="ps-4">
                                                                {index === 0 && (
                                                                    <span className="text-warning fs-5">🥇</span>
                                                                )}
                                                                {index === 1 && (
                                                                    <span className="text-secondary fs-5">🥈</span>
                                                                )}
                                                                {index === 2 && (
                                                                    <span className="text-warning fs-5">🥉</span>
                                                                )}
                                                                {index > 2 && (
                                                                    <span className="text-muted">#{index + 1}</span>
                                                                )}
                                                            </td>
                                                            <td>
                                                                <div className="d-flex align-items-center gap-2">
                                                                    <i className="bi bi-person-circle text-muted"></i>
                                                                    {s.username}
                                                                    {s.username === username && (
                                                                        <span className="badge bg-secondary">You</span>
                                                                    )}
                                                                </div>
                                                            </td>
                                                            <td className="text-end pe-4 fw-bold">
                                                                {s.score.toLocaleString()}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Player Rank Card (if not in top 10) */}
                            {playerRank > 10 && playerBestScore && (
                                <div className="card shadow-sm mt-3 border-info">
                                    <div className="card-body">
                                        <div className="d-flex justify-content-between align-items-center">
                                            <div>
                                                <span className="text-muted">Your Rank: </span>
                                                <span className="fw-bold">#{playerRank}</span>
                                            </div>
                                            <div>
                                                <span className="text-muted">Your Best Score: </span>
                                                <span className="fw-bold fs-5">{playerBestScore.score.toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-5">
                        <i className="bi bi-exclamation-circle display-1 text-muted mb-3 d-block"></i>
                        <h5 className="text-muted">Game not found</h5>
                    </div>
                )}
            </div>
        </Main>
    );
}