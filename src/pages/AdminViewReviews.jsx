
import React, { useEffect, useState } from "react";
import api from "../axiosConfig";

function AdminViewReviews() {

    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch all customer reviews
    useEffect(() => {
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        try {
            setLoading(true);

            const response = await api.get("/review/api/");

            setReviews(response.data);
            setError("");

        } catch (error) {
            console.error("Error fetching reviews:", error);
            setError("Failed to load customer reviews.");

        } finally {
            setLoading(false);
        }
    };

    // Delete review
    const handleDeleteReview = async (reviewId) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this review?"
        );

        if (!confirmDelete) {
            return;
        }

        try {
            await api.delete(`/review/api/${reviewId}/`);

            setReviews((previousReviews) =>
                previousReviews.filter(
                    (review) => review.id !== reviewId
                )
            );

            alert("Review deleted successfully!");

        } catch (error) {
            console.error("Error deleting review:", error);

            alert(
                error.response?.data?.message ||
                "Failed to delete review."
            );
        }
    };

    // Loading message
    if (loading) {
        return (
            <p className="text-center mt-5">
                Loading customer reviews...
            </p>
        );
    }

    // Error message
    if (error) {
        return (
            <div className="container py-5">
                <p className="text-danger">{error}</p>

                <button
                    className="btn btn-primary"
                    onClick={fetchReviews}
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="container py-5">

            {/* Admin Review Header */}
            <div className="admin-review-header">

                <h1>Customer Reviews</h1>

                <p>
                    View and manage reviews submitted by your customers.
                </p>

            </div>

            {/* Customer Reviews */}
            {reviews.length > 0 ? (

                reviews.map((review) => (

                    <div
                        className="admin-review-card"
                        key={review.id}
                    >

                        <div className="admin-review-details">

                            {/* Food Name */}
                            <h5>
                                {review.food_name}
                            </h5>

                            {/* Reviewer Username */}
                            <p className="admin-review-user">
                                <i className="bi bi-person-circle"></i>

                                {" "}Reviewed by{" "}

                                <strong>
                                    {review.username}
                                </strong>
                            </p>

                            {/* Review Rating */}
                            <div className="admin-review-rating mb-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <i
                                        key={star}
                                        className={
                                            star <= review.rating
                                                ? "bi bi-star-fill"
                                                : "bi bi-star"
                                        }
                                    ></i>
                                ))}

                                <span>
                                    {" "}{review.rating}/5
                                </span>
                            </div>

                            {/* Review Description */}
                            <p className="admin-review-description">
                                {review.description}
                            </p>

                            {/* Review Date */}
                            <small className="admin-review-date">
                                <i className="bi bi-calendar3"></i>

                                {" "}

                                {new Date(
                                    review.created_at
                                ).toLocaleDateString("en-GB", {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric"
                                })}
                            </small>

                        </div>

                        {/* Delete Review */}
                        <button
                            type="button"
                            className="admin-review-delete"
                            onClick={() =>
                                handleDeleteReview(review.id)
                            }
                        >
                            <i className="bi bi-trash"></i>
                            {" "}Delete Review
                        </button>

                    </div>

                ))

            ) : (

                /* No Reviews Message */
                <div className="no-reviews-container">

                    <div className="no-reviews-content">

                        <h2>
                            No Customer Reviews Added Yet
                        </h2>

                    </div>

                </div>

            )}

        </div>
    );
}

export default AdminViewReviews;
