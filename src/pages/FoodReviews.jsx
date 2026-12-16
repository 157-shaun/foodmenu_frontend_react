
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../axiosConfig";

function FoodReviews() {

    const { foodId } = useParams();

    const [food, setFood] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch food details and reviews
    useEffect(() => {
        const fetchFoodReviews = async () => {

            setLoading(true);
            setError("");

            try {
                const [foodResponse, reviewResponse] = await Promise.all([
                    api.get(`/api/foods/${foodId}/`),
                    api.get("/review/api/")
                ]);

                setFood(foodResponse.data);

                const selectedReviews = reviewResponse.data.filter(
                    (review) =>
                        String(review.food) === String(foodId)
                );

                setReviews(selectedReviews);

            } catch (error) {
                console.error("Error fetching food reviews:", error);
                setError("Failed to load food reviews.");

            } finally {
                setLoading(false);
            }
        };

        fetchFoodReviews();

    }, [foodId]);

    // Get image URL
    const getImageUrl = (image) => {
        if (!image) return null;

        return image.startsWith("http")
            ? image
            : `http://127.0.0.1:8000${image}`;
    };

    // Loading message
    if (loading) {
        return (
            <p className="text-center mt-5">
                Loading reviews...
            </p>
        );
    }

    // Error message
    if (error || !food) {
        return (
            <div className="container py-5">

                <p className="text-danger">
                    {error || "Food not found."}
                </p>

                <Link
                    to="/food-list"
                    className="btn btn-primary"
                >
                    Back to Food List
                </Link>

            </div>
        );
    }

    return (
        <div className="container py-5">

            {/* Back Button */}
            <Link
                to="/food-list"
                className="btn btn-outline-secondary mb-4"
            >
                <i className="bi bi-arrow-left me-2"></i>
                Back to Food List
            </Link>

            {/* Compact Food Details Header */}
            <div className="food-review-header mb-4">

                {food.image && (
                    <img
                        src={getImageUrl(food.image)}
                        alt={food.name}
                        className="food-review-header-image"
                    />
                )}

                <div className="food-review-header-content">

                    <span className="food-review-label">
                        FOOD REVIEWS
                    </span>

                    <h2>
                        {food.name}
                    </h2>

                    <div className="food-review-count">
                        <i className="bi bi-chat-left-text"></i>

                        Customer Reviews ({reviews.length})
                    </div>

                </div>

            </div>

            {/* Customer Reviews */}
            {reviews.length === 0 ? (

                <div className="food-no-reviews">
                    <i className="bi bi-chat-square-text"></i>

                    <p className="mb-0">
                        No reviews for this food yet.
                    </p>
                </div>

            ) : (

                reviews.map((review) => (

                    <div
                        className="card food-customer-review mb-3"
                        key={review.id}
                    >

                        <div className="card-body">

                            {/* Review Username */}
                            <div className="d-flex align-items-center gap-2 mb-3">

                                <div className="review-user-icon">
                                    <i className="bi bi-person-fill"></i>
                                </div>

                                <h5 className="card-title mb-0">
                                    {review.username}
                                </h5>

                            </div>

                            {/* Review Description */}
                            <p className="mb-2">
                                {review.description}
                            </p>

                            {/* Star Rating */}
                            <p className="text-warning mb-2">
                                {"★".repeat(Number(review.rating))}
                                {"☆".repeat(5 - Number(review.rating))}
                            </p>

                            {/* Review Date */}
                            <small className="text-muted">
                                <i className="bi bi-calendar3 me-2"></i>

                                {new Date(
                                    review.created_at
                                ).toLocaleDateString()}
                            </small>

                        </div>

                    </div>

                ))

            )}

        </div>
    );
}

export default FoodReviews;
