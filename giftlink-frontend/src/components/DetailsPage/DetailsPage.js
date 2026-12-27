import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { urlConfig } from '../../config';
import './DetailsPage.css';

function DetailsPage() {
    const navigate = useNavigate();
    const { productId } = useParams();

    const [gift, setGift] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [newComment, setNewComment] = useState('');
    const [comments, setComments] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [commentError, setCommentError] = useState('');

    const fetchGift = useCallback(async () => {
        try {
            const response = await fetch(
                `${urlConfig.backendUrl}/api/gifts/${productId}`
            );

            if (!response.ok) {
                throw new Error('Could not fetch gift details');
            }

            const data = await response.json();
            setGift(data);
            setComments(data.comments || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [productId]);

    useEffect(() => {
        const token = sessionStorage.getItem('auth-token');

        if (!token) {
            navigate('/app/login');
            return;
        }

        fetchGift();
        window.scrollTo(0, 0);
    }, [productId, navigate, fetchGift]);

    const handleBackClick = () => {
        navigate(-1);
    };

    const handleSubmitComment = async (e) => {
        e.preventDefault();

        if (!newComment.trim()) {
            setCommentError('Please write a comment first.');
            return;
        }

        const token = sessionStorage.getItem('auth-token');

        if (!token) {
            navigate('/app/login');
            return;
        }

        setSubmitting(true);
        setCommentError('');

        try {
            const response = await fetch(
                `${urlConfig.backendUrl}/api/gifts/${productId}/comments`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        comment: newComment
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Could not submit comment');
            }

            setNewComment('');
            await fetchGift();
        } catch (err) {
            setCommentError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error}</div>;
    if (!gift) return <div>Gift not found</div>;

    return (
        <div className="container mt-5">
            <button className="btn btn-secondary mb-3" onClick={handleBackClick}>
                Back
            </button>

            <div className="card product-details-card">
                <div className="card-header text-white">
                    <h2 className="details-title">{gift.name}</h2>
                </div>

                <div className="card-body">
                    <div className="image-placeholder-large">
                        {gift.image ? (
                            <img
                                src={gift.image}
                                alt={gift.name}
                                className="product-image-large"
                            />
                        ) : (
                            <div className="no-image-available-large">
                                No Image Available
                            </div>
                        )}
                    </div>

                    <p><strong>Category:</strong> {gift.category}</p>
                    <p><strong>Condition:</strong> {gift.condition}</p>
                    <p><strong>Date Added:</strong> {gift.date_added}</p>
                    <p><strong>Age (Years):</strong> {gift.age_years}</p>
                    <p><strong>Description:</strong> {gift.description}</p>
                </div>
            </div>

            <div className="comments-section mt-4">
                <h3 className="mb-3">Comments</h3>

                {comments.length === 0 ? (
                    <p>No comments yet. Be the first to comment!</p>
                ) : (
                    comments.map((comment, index) => (
                        <div key={index} className="card mb-3">
                            <div className="card-body">
                                <p className="comment-author">
                                    <strong>{comment.author}:</strong>
                                </p>
                                <p className="comment-text">{comment.comment}</p>
                            </div>
                        </div>
                    ))
                )}

                <form onSubmit={handleSubmitComment}>
                    <div className="mb-3">
                        <label className="form-label">
                            Write Your Comment
                        </label>

                        <textarea
                            className="form-control"
                            rows="4"
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Write your comment here..."
                        />
                    </div>

                    {commentError && (
                        <p className="text-danger">{commentError}</p>
                    )}

                    <button
                        type="submit"
                        className="btn btn-success"
                        disabled={submitting}
                    >
                        {submitting ? 'Submitting...' : 'Submit Comment'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default DetailsPage;
