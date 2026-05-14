import React, { useState, useEffect, useRef } from 'react';
import api from '../../services/api';
import Main from '../Layouts/Main';

export default function Reports() {
    const printRef = useRef();
    
    const [reportData, setReportData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('overview');
    const [isPrinting, setIsPrinting] = useState(false);

    useEffect(() => {
        fetchReportData();
    }, []);

    const fetchReportData = async () => {
        try {
            setLoading(true);
            setError('');
            const response = await api.get('/reports');
            setReportData(response.data.data);
        } catch (err) {
            console.error('Error fetching report:', err);
            setError('Failed to load report data');
        } finally {
            setLoading(false);
        }
    };

    const formatDateShort = (dateString) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const handlePrint = () => {
        setIsPrinting(true);
        setTimeout(() => {
            window.print();
            setIsPrinting(false);
        }, 100);
    };

    return (
        <Main>
            <div className="container-fluid px-4 py-4" ref={printRef}>
                {/* Header */}
                <div className="d-flex justify-content-between align-items-center mb-4 no-print">
                    <div>
                        <h2 className="fw-bold text-secondary mb-0">
                            <i className="bi bi-graph-up me-2"></i>
                            Reports & Analytics
                        </h2>
                        <small className="text-muted">
                            Generated at: {new Date().toLocaleString()}
                        </small>
                    </div>
                    <div className="d-flex gap-2">
                        <button 
                            className="btn btn-outline-secondary"
                            onClick={fetchReportData}
                            disabled={loading}
                        >
                            <i className="bi bi-arrow-clockwise me-2"></i>
                            Refresh
                        </button>
                        <button 
                            className="btn btn-secondary text-white"
                            onClick={handlePrint}
                        >
                            <i className="bi bi-printer me-2"></i>
                            Print Report
                        </button>
                    </div>
                </div>

                {/* Print Header */}
                <div className="print-only mb-4" style={{ display: 'none' }}>
                    <div className="text-center border-bottom pb-3 mb-4">
                        <h3 className="fw-bold">LKS Games - Report</h3>
                        <p className="text-muted mb-0">
                            Generated: {new Date().toLocaleString()}
                        </p>
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div className="alert alert-danger alert-dismissible fade show no-print" role="alert">
                        {error}
                        <button type="button" className="btn-close" onClick={() => setError('')}></button>
                    </div>
                )}

                {/* Loading */}
                {loading && (
                    <div className="text-center py-5">
                        <div className="spinner-border text-secondary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                        <p className="text-muted mt-2">Loading report data...</p>
                    </div>
                )}

                {/* Report Content */}
                {reportData && !loading && (
                    <>
                        {/* Summary Cards */}
                        <div className="row g-3 mb-4">
                            <div className="col-md-3 col-6">
                                <div className="card border-0 shadow-sm">
                                    <div className="card-body text-center">
                                        <i className="bi bi-controller text-primary display-6"></i>
                                        <h3 className="fw-bold text-dark mb-0 mt-2">
                                            {reportData.summary.total_games}
                                        </h3>
                                        <small className="text-muted">Total Games</small>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-3 col-6">
                                <div className="card border-0 shadow-sm">
                                    <div className="card-body text-center">
                                        <i className="bi bi-people text-success display-6"></i>
                                        <h3 className="fw-bold text-dark mb-0 mt-2">
                                            {reportData.summary.total_users}
                                        </h3>
                                        <small className="text-muted">Total Users</small>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-3 col-6">
                                <div className="card border-0 shadow-sm">
                                    <div className="card-body text-center">
                                        <i className="bi bi-star text-warning display-6"></i>
                                        <h3 className="fw-bold text-dark mb-0 mt-2">
                                            {reportData.summary.total_scores}
                                        </h3>
                                        <small className="text-muted">Total Scores</small>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-3 col-6">
                                <div className="card border-0 shadow-sm">
                                    <div className="card-body text-center">
                                        <i className="bi bi-box-seam text-info display-6"></i>
                                        <h3 className="fw-bold text-dark mb-0 mt-2">
                                            {reportData.summary.total_versions}
                                        </h3>
                                        <small className="text-muted">Total Versions</small>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Additional Stats */}
                        <div className="row g-3 mb-4">
                            <div className="col-md-4">
                                <div className="card border-0 shadow-sm">
                                    <div className="card-body text-center">
                                        <i className="bi bi-calculator text-info display-6"></i>
                                        <h3 className="fw-bold text-dark mb-0 mt-2">
                                            {reportData.summary.avg_scores_per_game}
                                        </h3>
                                        <small className="text-muted">Avg Scores per Game</small>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Tabs */}
                        <ul className="nav nav-tabs mb-4 no-print">
                            <li className="nav-item">
                                <button 
                                    className={`nav-link ${activeTab === 'overview' ? 'active' : 'text-secondary'}`}
                                    onClick={() => setActiveTab('overview')}
                                >
                                    <i className="bi bi-pie-chart me-1"></i>
                                    Overview
                                </button>
                            </li>
                            <li className="nav-item">
                                <button 
                                    className={`nav-link ${activeTab === 'games' ? 'active' : 'text-secondary'}`}
                                    onClick={() => setActiveTab('games')}
                                >
                                    <i className="bi bi-controller me-1"></i>
                                    Games
                                </button>
                            </li>
                            <li className="nav-item">
                                <button 
                                    className={`nav-link ${activeTab === 'users' ? 'active' : 'text-secondary'}`}
                                    onClick={() => setActiveTab('users')}
                                >
                                    <i className="bi bi-people me-1"></i>
                                    Users
                                </button>
                            </li>
                            <li className="nav-item">
                                <button 
                                    className={`nav-link ${activeTab === 'scores' ? 'active' : 'text-secondary'}`}
                                    onClick={() => setActiveTab('scores')}
                                >
                                    <i className="bi bi-trophy me-1"></i>
                                    High Scores
                                </button>
                            </li>
                        </ul>

                        {/* Overview Tab */}
                        {(activeTab === 'overview' || isPrinting) && (
                            <div className="row g-4">
                                {/* Popular Games */}
                                <div className="col-lg-6">
                                    <div className="card shadow-sm">
                                        <div className="card-header bg-white">
                                            <h5 className="card-title mb-0 text-secondary">
                                                <i className="bi bi-fire me-2"></i>
                                                Popular Games
                                            </h5>
                                        </div>
                                        <div className="card-body p-0">
                                            <div className="table-responsive">
                                                <table className="table table-hover mb-0">
                                                    <thead className="table-light">
                                                        <tr>
                                                            <th className="ps-3">#</th>
                                                            <th>Game</th>
                                                            <th>Author</th>
                                                            <th className="text-end pe-3">Scores</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {reportData.popular_games.map((game, index) => (
                                                            <tr key={index}>
                                                                <td className="ps-3">
                                                                    {index < 3 ? (
                                                                        <span className="text-warning">
                                                                            {['🥇', '🥈', '🥉'][index]}
                                                                        </span>
                                                                    ) : (
                                                                        <span className="text-muted">{index + 1}</span>
                                                                    )}
                                                                </td>
                                                                <td className="fw-medium">{game.title}</td>
                                                                <td className="text-muted">{game.author}</td>
                                                                <td className="text-end pe-3">
                                                                    <span className="badge bg-secondary">
                                                                        {game.score_count}
                                                                    </span>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Active Users */}
                                <div className="col-lg-6">
                                    <div className="card shadow-sm">
                                        <div className="card-header bg-white">
                                            <h5 className="card-title mb-0 text-secondary">
                                                <i className="bi bi-person-check me-2"></i>
                                                Most Active Users
                                            </h5>
                                        </div>
                                        <div className="card-body p-0">
                                            <div className="table-responsive">
                                                <table className="table table-hover mb-0">
                                                    <thead className="table-light">
                                                        <tr>
                                                            <th className="ps-3">#</th>
                                                            <th>Username</th>
                                                            <th className="text-end pe-3">Scores</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {reportData.active_users.map((user, index) => (
                                                            <tr key={index}>
                                                                <td className="ps-3">
                                                                    {index < 3 ? (
                                                                        <span className="text-warning">
                                                                            {['🥇', '🥈', '🥉'][index]}
                                                                        </span>
                                                                    ) : (
                                                                        <span className="text-muted">{index + 1}</span>
                                                                    )}
                                                                </td>
                                                                <td className="fw-medium">{user.username}</td>
                                                                <td className="text-end pe-3">
                                                                    <span className="badge bg-secondary">
                                                                        {user.score_count}
                                                                    </span>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Games Tab */}
                        {(activeTab === 'games' || isPrinting) && (
                            <div className="card shadow-sm">
                                <div className="card-header bg-white">
                                    <h5 className="card-title mb-0 text-secondary">
                                        <i className="bi bi-controller me-2"></i>
                                        All Games Report
                                    </h5>
                                </div>
                                <div className="card-body p-0">
                                    <div className="table-responsive">
                                        <table className="table table-hover mb-0">
                                            <thead className="table-light">
                                                <tr>
                                                    <th className="ps-3">Title</th>
                                                    <th>Author</th>
                                                    <th className="text-center">Versions</th>
                                                    <th className="text-center">Latest Ver</th>
                                                    <th className="text-end pe-3">Created</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {reportData.games_by_version.map((game, index) => (
                                                    <tr key={index}>
                                                        <td className="ps-3 fw-medium">
                                                            <div>{game.title}</div>
                                                            <small className="text-muted">{game.description?.substring(0, 50)}...</small>
                                                        </td>
                                                        <td className="text-muted">{game.author}</td>
                                                        <td className="text-center">
                                                            <span className="badge bg-info">{game.version_count}</span>
                                                        </td>
                                                        <td className="text-center">v{game.latest_version}</td>
                                                        <td className="text-end pe-3 text-muted small">
                                                            {formatDateShort(game.created_at)}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Users Tab */}
                        {(activeTab === 'users' || isPrinting) && (
                            <div className="card shadow-sm">
                                <div className="card-header bg-white">
                                    <h5 className="card-title mb-0 text-secondary">
                                        <i className="bi bi-people me-2"></i>
                                        Users Report
                                    </h5>
                                </div>
                                <div className="card-body p-0">
                                    <div className="table-responsive">
                                        <table className="table table-hover mb-0">
                                            <thead className="table-light">
                                                <tr>
                                                    <th className="ps-3">#</th>
                                                    <th>Username</th>
                                                    <th className="text-center">Total Scores</th>
                                                    <th className="text-end pe-3">Joined</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {reportData.active_users.map((user, index) => (
                                                    <tr key={index}>
                                                        <td className="ps-3 text-muted">{index + 1}</td>
                                                        <td className="fw-medium">{user.username}</td>
                                                        <td className="text-center">
                                                            <span className="badge bg-secondary">
                                                                {user.score_count}
                                                            </span>
                                                        </td>
                                                        <td className="text-end pe-3 text-muted small">
                                                            {formatDateShort(user.created_at)}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* High Scores Tab */}
                        {(activeTab === 'scores' || isPrinting) && (
                            <div className="card shadow-sm">
                                <div className="card-header bg-white">
                                    <h5 className="card-title mb-0 text-secondary">
                                        <i className="bi bi-trophy me-2"></i>
                                        High Scores Report
                                    </h5>
                                </div>
                                <div className="card-body p-0">
                                    <div className="table-responsive">
                                        <table className="table table-hover mb-0">
                                            <thead className="table-light">
                                                <tr>
                                                    <th className="ps-3">#</th>
                                                    <th>Game</th>
                                                    <th>Player</th>
                                                    <th className="text-center">Version</th>
                                                    <th className="text-end pe-3">High Score</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {reportData.high_scores.map((score, index) => (
                                                    <tr key={index}>
                                                        <td className="ps-3">
                                                            {index < 3 ? (
                                                                <span className="text-warning">
                                                                    {['🥇', '🥈', '🥉'][index]}
                                                                </span>
                                                            ) : (
                                                                <span className="text-muted">{index + 1}</span>
                                                            )}
                                                        </td>
                                                        <td className="fw-medium">{score.game_title}</td>
                                                        <td className="text-muted">{score.username}</td>
                                                        <td className="text-center">v{score.version}</td>
                                                        <td className="text-end pe-3">
                                                            <span className="fw-bold text-success">
                                                                {score.high_score.toLocaleString()}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Recent Scores (always visible) */}
                        <div className="card shadow-sm mt-4">
                            <div className="card-header bg-white">
                                <h5 className="card-title mb-0 text-secondary">
                                    <i className="bi bi-clock-history me-2"></i>
                                    Recent Scores (Last 50)
                                </h5>
                            </div>
                            <div className="card-body p-0">
                                <div className="table-responsive">
                                    <table className="table table-hover mb-0">
                                        <thead className="table-light">
                                            <tr>
                                                <th className="ps-3">Player</th>
                                                <th>Game</th>
                                                <th className="text-center">Version</th>
                                                <th className="text-end">Score</th>
                                                <th className="text-end pe-3">Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {reportData.recent_scores.map((score, index) => (
                                                <tr key={index}>
                                                    <td className="ps-3 fw-medium">{score.username}</td>
                                                    <td>{score.game_title}</td>
                                                    <td className="text-center">v{score.version}</td>
                                                    <td className="text-end">{score.score.toLocaleString()}</td>
                                                    <td className="text-end pe-3 text-muted small">
                                                        {formatDateShort(score.created_at)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Print Styles */}
            <style>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    .flex-grow-1, .flex-grow-1 * {
                        visibility: visible;
                    }
                    .flex-grow-1 {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                    }
                    .no-print, .no-print * {
                        display: none !important;
                    }
                    .print-only {
                        display: block !important;
                    }
                    .card {
                        break-inside: avoid;
                        border: 1px solid #dee2e6 !important;
                    }
                    .table {
                        font-size: 12px;
                    }
                    .navbar, .navbar * {
                        display: none !important;
                    }
                }
            `}</style>
        </Main>
    );
}