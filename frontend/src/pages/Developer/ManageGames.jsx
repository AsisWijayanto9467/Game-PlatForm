import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import Main from '../Layouts/Main';

export default function ManageGames() {
    const navigate = useNavigate();
    const { slug } = useParams();
    
    const [games, setGames] = useState([]);
    const [selectedGame, setSelectedGame] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    
    // Form states
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [zipFile, setZipFile] = useState(null);
    
    // UI states
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [creating, setCreating] = useState(false);
    const [formErrors, setFormErrors] = useState({});

    const username = localStorage.getItem('username');
    const token = localStorage.getItem('token');

    // Fetch all games by current developer
    const fetchGames = useCallback(async () => {
        try {
            setLoading(true);
            setError('');
            
            const response = await api.get('/games', {
                params: {
                    page: 0,
                    size: 100,
                    sortBy: 'title',
                    sortDir: 'asc'
                }
            });

            // Filter games by current user
            const userGames = response.data.content.filter(
                game => game.author === username
            );
            
            setGames(userGames);
            
            // If slug is provided in URL, select that game
            if (slug) {
                const game = userGames.find(g => g.slug === slug);
                if (game) {
                    handleSelectGame(game);
                } else {
                    navigate('/manage-games');
                }
            }
        } catch (err) {
            console.error('Error fetching games:', err);
            setError('Failed to load games');
        } finally {
            setLoading(false);
        }
    }, [username, slug, navigate]);

    useEffect(() => {
        fetchGames();
    }, [fetchGames]);

    // Fetch game details
    const fetchGameDetails = async (gameSlug) => {
        try {
            const response = await api.get(`/games/${gameSlug}`);
            return response.data;
        } catch (err) {
            console.error('Error fetching game details:', err);
            throw err;
        }
    };

    // Handle game selection
    const handleSelectGame = async (game) => {
        try {
            setLoading(true);
            const details = await fetchGameDetails(game.slug);
            setSelectedGame(details);
            setTitle(details.title);
            setDescription(details.description);
            setFormErrors({});
            setSuccess('');
            setError('');
            setZipFile(null);
            setShowCreateForm(false);
            
            // Update URL
            if (slug !== game.slug) {
                navigate(`/manage-games/${game.slug}`);
            }
        } catch (err) {
            console.log(err);
            setError('Failed to load game details');
        } finally {
            setLoading(false);
        }
    };

    // Handle create new game with initial version
    const handleCreateGame = async (e) => {
        e.preventDefault();
        
        // Validation
        const errors = {};
        if (!title || title.length < 3 || title.length > 60) {
            errors.title = 'Title must be between 3 and 60 characters';
        }
        if (!description || description.length > 200) {
            errors.description = 'Description must not exceed 200 characters';
        }
        if (!zipFile) {
            errors.zipfile = 'Please upload the first version (ZIP file)';
        } else if (!zipFile.name.endsWith('.zip')) {
            errors.zipfile = 'File must be a ZIP file';
        }
        
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }
        
        try {
            setCreating(true);
            setError('');
            setSuccess('');
            
            // Create FormData for multipart upload
            const formData = new FormData();
            formData.append('title', title);
            formData.append('description', description);
            formData.append('zipfile', zipFile);
            formData.append('token', token);
            
            const response = await api.post('/games', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            
            setSuccess('Game created successfully with initial version!');
            setFormErrors({});
            
            // Clear form
            setTitle('');
            setDescription('');
            setZipFile(null);
            setShowCreateForm(false);
            
            // Reset file input
            const fileInput = document.getElementById('createZipFileInput');
            if (fileInput) fileInput.value = '';
            
            // Refresh game list
            await fetchGames();
            
            // Navigate to the new game
            if (response.data.slug) {
                navigate(`/manage-games/${response.data.slug}`);
            }
        } catch (err) {
            console.error('Error creating game:', err);
            if (err.response?.data?.violations) {
                const violations = {};
                Object.keys(err.response.data.violations).forEach(key => {
                    violations[key] = err.response.data.violations[key].message;
                });
                setFormErrors(violations);
            } else {
                setError(err.response?.data?.message || 'Failed to create game');
            }
        } finally {
            setCreating(false);
        }
    };

    // Handle update title and description
    const handleUpdate = async (e) => {
        e.preventDefault();
        
        if (!selectedGame) return;
        
        // Validation
        const errors = {};
        if (!title || title.length < 3 || title.length > 60) {
            errors.title = 'Title must be between 3 and 60 characters';
        }
        if (!description || description.length > 200) {
            errors.description = 'Description must not exceed 200 characters';
        }
        
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }
        
        try {
            setLoading(true);
            setError('');
            setSuccess('');
            
            await api.put(`/games/${selectedGame.slug}`, {
                title,
                description
            });
            
            setSuccess('Game updated successfully');
            setFormErrors({});
            
            // Refresh game list
            fetchGames();
            
            // Update selected game
            if (title !== selectedGame.title) {
                const newSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                navigate(`/manage-games/${newSlug}`);
            }
        } catch (err) {
            console.error('Error updating game:', err);
            if (err.response?.data?.violations) {
                const violations = {};
                Object.keys(err.response.data.violations).forEach(key => {
                    violations[key] = err.response.data.violations[key].message;
                });
                setFormErrors(violations);
            } else {
                setError(err.response?.data?.message || 'Failed to update game');
            }
        } finally {
            setLoading(false);
        }
    };

    // Handle file change for create form
    const handleCreateFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (!file.name.endsWith('.zip')) {
                setFormErrors(prev => ({
                    ...prev,
                    zipfile: 'File must be a ZIP file'
                }));
                e.target.value = '';
                return;
            }
            setZipFile(file);
            setFormErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors.zipfile;
                return newErrors;
            });
        }
    };

    // Handle file upload for existing game
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (!file.name.endsWith('.zip')) {
                setError('Please select a ZIP file');
                e.target.value = '';
                return;
            }
            setZipFile(file);
            setError('');
        }
    };

    // Handle upload new version
    const handleUpload = async () => {
        if (!zipFile || !selectedGame) {
            setError('Please select a ZIP file first');
            return;
        }

        try {
            setUploading(true);
            setError('');
            setSuccess('');

            const formData = new FormData();
            formData.append('zipfile', zipFile);
            formData.append('token', token);

            await api.post(`/games/${selectedGame.slug}/upload`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            setSuccess('New version uploaded successfully');
            setZipFile(null);
            
            // Reset file input
            const fileInput = document.getElementById('zipFileInput');
            if (fileInput) fileInput.value = '';
            
            // Refresh game details
            fetchGameDetails(selectedGame.slug);
        } catch (err) {
            console.error('Error uploading game:', err);
            setError(err.response?.data?.message || err.response?.data || 'Failed to upload game');
        } finally {
            setUploading(false);
        }
    };

    // Handle delete game
    const handleDelete = async () => {
        if (!selectedGame) return;
        
        try {
            setLoading(true);
            await api.delete(`/games/${selectedGame.slug}`);
            
            setShowDeleteModal(false);
            setSelectedGame(null);
            setTitle('');
            setDescription('');
            setZipFile(null);
            setSuccess('Game deleted successfully');
            
            // Refresh game list
            fetchGames();
            navigate('/manage-games');
        } catch (err) {
            console.error('Error deleting game:', err);
            setError(err.response?.data?.message || 'Failed to delete game');
            setShowDeleteModal(false);
        } finally {
            setLoading(false);
        }
    };

    // Handle create new button click
    const handleCreateNewClick = () => {
        setShowCreateForm(true);
        setSelectedGame(null);
        setTitle('');
        setDescription('');
        setZipFile(null);
        setFormErrors({});
        setSuccess('');
        setError('');
        navigate('/manage-games');
    };

    // Handle cancel create
    const handleCancelCreate = () => {
        setShowCreateForm(false);
        setTitle('');
        setDescription('');
        setZipFile(null);
        setFormErrors({});
    };

    return (
        <Main>
            <div className="container-fluid px-4 py-4">
                {/* Page Header */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h2 className="fw-bold text-secondary mb-0">Manage Games</h2>
                    <button
                        className="btn btn-success"
                        onClick={handleCreateNewClick}
                    >
                        <i className="bi bi-plus-circle me-2"></i>
                        Create New Game
                    </button>
                </div>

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

                <div className="row g-4">
                    {/* Games List Sidebar */}
                    <div className="col-md-4">
                        <div className="card shadow-sm">
                            <div className="card-header bg-white d-flex justify-content-between align-items-center">
                                <h5 className="card-title mb-0 text-secondary">Your Games</h5>
                                <span className="badge bg-secondary">{games.length}</span>
                            </div>
                            <div className="card-body p-0">
                                {loading && !selectedGame && (
                                    <div className="text-center py-4">
                                        <div className="spinner-border text-secondary" role="status">
                                            <span className="visually-hidden">Loading...</span>
                                        </div>
                                    </div>
                                )}
                                
                                {games.length === 0 && !loading ? (
                                    <div className="text-center py-4 text-muted">
                                        <i className="bi bi-controller display-4 d-block mb-2"></i>
                                        <p className="mb-3">No games found</p>
                                        <button
                                            className="btn btn-success btn-sm"
                                            onClick={handleCreateNewClick}
                                        >
                                            <i className="bi bi-plus-circle me-1"></i>
                                            Create Your First Game
                                        </button>
                                    </div>
                                ) : (
                                    <div className="list-group list-group-flush">
                                        {games.map((game) => (
                                            <button
                                                key={game.slug}
                                                className={`list-group-item list-group-item-action d-flex align-items-center gap-3 ${
                                                    selectedGame?.slug === game.slug ? 'active' : ''
                                                }`}
                                                onClick={() => handleSelectGame(game)}
                                            >
                                                <img
                                                    src={game.thumbnail ? `http://127.0.0.1:8000${game.thumbnail}` : 'https://via.placeholder.com/48x48?text=No+Image'}
                                                    alt={game.title}
                                                    className="rounded"
                                                    style={{
                                                        width: '48px',
                                                        height: '48px',
                                                        objectFit: 'cover'
                                                    }}
                                                    onError={(e) => {
                                                        e.target.src = 'https://via.placeholder.com/48x48?text=No+Image';
                                                    }}
                                                />
                                                <div className="text-start">
                                                    <div className="fw-medium">{game.title}</div>
                                                    <small className="text-muted">
                                                        Scores: {game.scoreCount}
                                                    </small>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Main Content Area */}
                    <div className="col-md-8">
                        {/* Create New Game Form */}
                        {showCreateForm && (
                            <div className="card shadow-sm border-success mb-4">
                                <div className="card-header bg-success text-white">
                                    <h5 className="card-title mb-0">
                                        <i className="bi bi-plus-circle me-2"></i>
                                        Create New Game
                                    </h5>
                                </div>
                                <div className="card-body">
                                    <form onSubmit={handleCreateGame}>
                                        <div className="mb-3">
                                            <label htmlFor="createTitle" className="form-label text-secondary fw-medium">
                                                Title <span className="text-danger">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                className={`form-control ${formErrors.title ? 'is-invalid' : ''}`}
                                                id="createTitle"
                                                value={title}
                                                onChange={(e) => setTitle(e.target.value)}
                                                placeholder="Enter game title"
                                            />
                                            {formErrors.title && (
                                                <div className="invalid-feedback">{formErrors.title}</div>
                                            )}
                                            <small className="text-muted">3-60 characters</small>
                                        </div>

                                        <div className="mb-3">
                                            <label htmlFor="createDescription" className="form-label text-secondary fw-medium">
                                                Description <span className="text-danger">*</span>
                                            </label>
                                            <textarea
                                                className={`form-control ${formErrors.description ? 'is-invalid' : ''}`}
                                                id="createDescription"
                                                rows="3"
                                                value={description}
                                                onChange={(e) => setDescription(e.target.value)}
                                                placeholder="Enter game description"
                                            ></textarea>
                                            {formErrors.description && (
                                                <div className="invalid-feedback">{formErrors.description}</div>
                                            )}
                                            <small className="text-muted">Max 200 characters</small>
                                        </div>

                                        <div className="mb-4">
                                            <label htmlFor="createZipFileInput" className="form-label text-secondary fw-medium">
                                                Initial Version (ZIP) <span className="text-danger">*</span>
                                            </label>
                                            <input
                                                type="file"
                                                className={`form-control ${formErrors.zipfile ? 'is-invalid' : ''}`}
                                                id="createZipFileInput"
                                                accept=".zip"
                                                onChange={handleCreateFileChange}
                                            />
                                            {formErrors.zipfile && (
                                                <div className="invalid-feedback">{formErrors.zipfile}</div>
                                            )}
                                            {zipFile && !formErrors.zipfile && (
                                                <div className="alert alert-info mt-2 py-2 mb-0">
                                                    <i className="bi bi-file-zip me-2"></i>
                                                    <small>Selected: {zipFile.name}</small>
                                                </div>
                                            )}
                                            <small className="text-muted">
                                                <i className="bi bi-info-circle me-1"></i>
                                                Upload the first version of your game (ZIP file required)
                                            </small>
                                        </div>

                                        <div className="d-flex gap-2">
                                            <button
                                                type="submit"
                                                className="btn btn-success"
                                                disabled={creating}
                                            >
                                                {creating ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                                        Creating...
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="bi bi-check-circle me-2"></i>
                                                        Create Game
                                                    </>
                                                )}
                                            </button>
                                            <button
                                                type="button"
                                                className="btn btn-light"
                                                onClick={handleCancelCreate}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}

                        {/* Game Management Form */}
                        {!showCreateForm && !selectedGame && (
                            <div className="card shadow-sm">
                                <div className="card-body text-center py-5">
                                    <i className="bi bi-arrow-left-circle display-1 text-muted mb-3 d-block"></i>
                                    <h5 className="text-muted">Select a game to manage</h5>
                                    <p className="text-muted">Choose a game from the list to edit its details, upload new version, or delete it.</p>
                                    <button
                                        className="btn btn-success"
                                        onClick={handleCreateNewClick}
                                    >
                                        <i className="bi bi-plus-circle me-2"></i>
                                        Or Create New Game
                                    </button>
                                </div>
                            </div>
                        )}

                        {!showCreateForm && selectedGame && (
                            <div className="card shadow-sm">
                                <div className="card-header bg-white">
                                    <h5 className="card-title mb-0 text-secondary">
                                        Edit: {selectedGame.title}
                                    </h5>
                                </div>
                                <div className="card-body">
                                    {/* Update Title & Description Form */}
                                    <form onSubmit={handleUpdate}>
                                        <div className="mb-3">
                                            <label htmlFor="title" className="form-label text-secondary fw-medium">
                                                Title
                                            </label>
                                            <input
                                                type="text"
                                                className={`form-control ${formErrors.title ? 'is-invalid' : ''}`}
                                                id="title"
                                                value={title}
                                                onChange={(e) => setTitle(e.target.value)}
                                                placeholder="Enter game title"
                                            />
                                            {formErrors.title && (
                                                <div className="invalid-feedback">{formErrors.title}</div>
                                            )}
                                            <small className="text-muted">3-60 characters</small>
                                        </div>

                                        <div className="mb-4">
                                            <label htmlFor="description" className="form-label text-secondary fw-medium">
                                                Description
                                            </label>
                                            <textarea
                                                className={`form-control ${formErrors.description ? 'is-invalid' : ''}`}
                                                id="description"
                                                rows="3"
                                                value={description}
                                                onChange={(e) => setDescription(e.target.value)}
                                                placeholder="Enter game description"
                                            ></textarea>
                                            {formErrors.description && (
                                                <div className="invalid-feedback">{formErrors.description}</div>
                                            )}
                                            <small className="text-muted">Max 200 characters</small>
                                        </div>

                                        <button
                                            type="submit"
                                            className="btn btn-secondary text-white"
                                            disabled={loading}
                                        >
                                            {loading ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                                    Updating...
                                                </>
                                            ) : (
                                                <>
                                                    <i className="bi bi-check-circle me-2"></i>
                                                    Update Game
                                                </>
                                            )}
                                        </button>
                                    </form>

                                    <hr className="my-4" />

                                    {/* Upload New Version */}
                                    <div className="mb-4">
                                        <h6 className="text-secondary fw-medium mb-3">Upload New Version</h6>
                                        <div className="mb-3">
                                            <label htmlFor="zipFileInput" className="form-label text-muted">
                                                Select ZIP file
                                            </label>
                                            <input
                                                type="file"
                                                className="form-control"
                                                id="zipFileInput"
                                                accept=".zip"
                                                onChange={handleFileChange}
                                            />
                                        </div>
                                        {zipFile && (
                                            <div className="alert alert-info mb-3">
                                                <i className="bi bi-file-zip me-2"></i>
                                                Selected file: {zipFile.name}
                                            </div>
                                        )}
                                        <button
                                            className="btn btn-outline-secondary"
                                            onClick={handleUpload}
                                            disabled={!zipFile || uploading}
                                        >
                                            {uploading ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                                    Uploading...
                                                </>
                                            ) : (
                                                <>
                                                    <i className="bi bi-upload me-2"></i>
                                                    Upload New Version
                                                </>
                                            )}
                                        </button>
                                    </div>

                                    <hr className="my-4" />

                                    {/* Delete Game */}
                                    <div>
                                        <h6 className="text-secondary fw-medium mb-3">Danger Zone</h6>
                                        <p className="text-muted small">
                                            Once you delete a game, there is no going back. Please be certain.
                                        </p>
                                        <button
                                            className="btn btn-outline-danger"
                                            onClick={() => setShowDeleteModal(true)}
                                        >
                                            <i className="bi bi-trash me-2"></i>
                                            Delete Game
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Delete Confirmation Modal */}
                {showDeleteModal && (
                    <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content">
                                <div className="modal-header border-0">
                                    <h5 className="modal-title text-danger">
                                        <i className="bi bi-exclamation-triangle me-2"></i>
                                        Delete Game
                                    </h5>
                                    <button
                                        type="button"
                                        className="btn-close"
                                        onClick={() => setShowDeleteModal(false)}
                                    ></button>
                                </div>
                                <div className="modal-body">
                                    <p className="mb-0">
                                        Are you sure you want to delete <strong>{selectedGame?.title}</strong>? 
                                        This action cannot be undone.
                                    </p>
                                </div>
                                <div className="modal-footer border-0">
                                    <button
                                        type="button"
                                        className="btn btn-light"
                                        onClick={() => setShowDeleteModal(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-danger"
                                        onClick={handleDelete}
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                Deleting...
                                            </>
                                        ) : (
                                            'Delete Game'
                                        )}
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