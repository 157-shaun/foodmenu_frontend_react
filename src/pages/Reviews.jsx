
import React, { useEffect, useState } from "react";
import api from "../axiosConfig";

function Reviews() {

    const [foods, setFoods] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    // Review form states
    const [showForm, setShowForm] = useState(false);
    const [formFoodId, setFormFoodId] = useState(null);
    const [editingReviewId, setEditingReviewId] = useState(null);
    const [description, setDescription] = useState("");
    const [rating, setRating] = useState(5);
    const [submitting, setSubmitting] = useState(false);

    // Get logged-in user
    const user = JSON.parse(localStorage.getItem("user") || "null");

    const isGuest = !user;
    const isAdmin = user?.is_superuser === true;
    const isNormalUser = user && !isAdmin;

    // Fetch foods and reviews
    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [foodResponse, reviewResponse] = await Promise.all([
                api.get("/api/foods/"),
                api.get("/review/api/")
            ]);

            setFoods(foodResponse.data);
            setReviews(reviewResponse.data);

        } catch (error) {
            console.error("Error fetching data:", error);
            alert("Failed to load reviews.");

        } finally {
            setLoading(false);
        }
    };

    // Open Add Review form
    const handleAddReview = (foodId) => {
        setFormFoodId(foodId);
        setEditingReviewId(null);
        setDescription("");
        setRating(5);
        setShowForm(true);
    };

    // Open Edit Review form
    const handleEditReview = (review) => {
        setFormFoodId(review.food);
        setEditingReviewId(review.id);
        setDescription(review.description);
        setRating(review.rating);
        setShowForm(true);
    };

    // Cancel review form
    const cancelForm = () => {
        setShowForm(false);
        setFormFoodId(null);
        setEditingReviewId(null);
        setDescription("");
        setRating(5);
    };

    // Submit Add or Edit Review
    const handleSubmitReview = async (e) => {
        e.preventDefault();

        if (!description.trim()) {
            alert("Please enter your review.");
            return;
        }

        try {
            setSubmitting(true);

            const reviewData = {
                food: formFoodId,
                rating: Number(rating),
                description: description.trim()
            };

            if (editingReviewId) {
                await api.put(
                    `/review/api/${editingReviewId}/`,
                    reviewData
                );

                alert("Review updated successfully!");

            } else {
                await api.post(
                    "/review/api/",
                    reviewData
                );

                alert("Review added successfully!");
            }

            cancelForm();
            await fetchData();

        } catch (error) {
            console.error("Error submitting review:", error);

            const errorMessage =
                error.response?.data?.message ||
                error.response?.data?.detail ||
                "Failed to save review.";

            alert(errorMessage);

        } finally {
            setSubmitting(false);
        }
    };

    // Delete Review
    const handleDeleteReview = async (reviewId) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this review?"
        );

        if (!confirmDelete) {
            return;
        }

        try {
            await api.delete(`/review/api/${reviewId}/`);

            alert("Review deleted successfully!");

            await fetchData();

        } catch (error) {
            console.error("Error deleting review:", error);

            alert(
                error.response?.data?.message ||
                "Failed to delete review."
            );
        }
    };

    // Get food image URL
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
                Loading...
            </p>
        );
    }

    return (
        <div className="container py-5">

            <h1 className="mb-4">
                Food Reviews
            </h1>

            <p>
                Share your experience with your favourite food.
            </p>

            {/* Food Cards */}
            <div className="row align-items-start">

                {foods.length === 0 ? (

                    <p>No foods available.</p>

                ) : (

                    foods.map((food) => {

                        const foodReviews = reviews.filter(
                            (review) =>
                                String(review.food) === String(food.id)
                        );

                        const userReview = foodReviews.find(
                            (review) =>
                                String(review.user) === String(user?.id)
                        );

                        const imageUrl = getImageUrl(food.image);

                        const isFormOpen =
                            showForm &&
                            String(formFoodId) === String(food.id);

                        return (

                            <div
                                className="col-md-4 mb-4"
                                key={food.id}
                            >

                                {/* Food Card */}
                                <div className="card">

                                    {/* Food Image */}
                                    {imageUrl && (
                                        <img
                                            src={imageUrl}
                                            className="card-img-top"
                                            alt={food.name}
                                            style={{
                                                height: "200px",
                                                objectFit: "cover"
                                            }}
                                        />
                                    )}

                                    <div className="card-body">

                                        {/* Food Name */}
                                        <h5 className="card-title">
                                            {food.name}
                                        </h5>

                                        {/* Display Reviews */}
                                        {foodReviews.length === 0 ? (

                                            <p className="text-muted">
                                                No reviews yet.
                                            </p>

                                        ) : (

                                            foodReviews.map((review) => {

                                                const isOwnReview =
                                                    String(review.user) === String(user?.id);

                                                return (

                                                    <div
                                                        className="border rounded p-3 mb-3"
                                                        key={review.id}
                                                    >

                                                        {/* Username for Guests and Admins */}
                                                        {(isGuest || isAdmin) && (
                                                            <strong>
                                                                {review.username}
                                                            </strong>
                                                        )}

                                                        {/* Review Description */}
                                                        <p className="mb-2">
                                                            {review.description}
                                                        </p>

                                                        {/* Star Rating */}
                                                        <p className="mb-1 text-warning">
                                                            {"★".repeat(Number(review.rating))}
                                                            {"☆".repeat(5 - Number(review.rating))}
                                                        </p>

                                                        {/* Review Date */}
                                                        <small className="text-muted">
                                                            {new Date(
                                                                review.created_at
                                                            ).toLocaleDateString()}
                                                        </small>

                                                        {/* Normal User Actions */}
                                                        {isNormalUser && isOwnReview && (

                                                            <div className="mt-2">

                                                                <button
                                                                    type="button"
                                                                    className="btn btn-primary btn-sm me-2"
                                                                    onClick={() =>
                                                                        handleEditReview(review)
                                                                    }
                                                                >
                                                                    Edit Review
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    className="btn btn-danger btn-sm"
                                                                    onClick={() =>
                                                                        handleDeleteReview(review.id)
                                                                    }
                                                                >
                                                                    Delete Review
                                                                </button>

                                                            </div>

                                                        )}

                                                        {/* Admin Delete Action */}
                                                        {isAdmin && (

                                                            <div className="mt-2">

                                                                <button
                                                                    type="button"
                                                                    className="btn btn-danger btn-sm"
                                                                    onClick={() =>
                                                                        handleDeleteReview(review.id)
                                                                    }
                                                                >
                                                                    Delete Review
                                                                </button>

                                                            </div>

                                                        )}

                                                    </div>

                                                );
                                            })

                                        )}

                                        {/* Normal User Add Review Button */}
                                        {isNormalUser && !userReview && (

                                            <button
                                                type="button"
                                                className="btn btn-primary btn-sm mt-2"
                                                onClick={() =>
                                                    handleAddReview(food.id)
                                                }
                                            >
                                                Add Review
                                            </button>

                                        )}

                                        {/* Review Form */}
                                        {isFormOpen && (

                                            <div className="border rounded p-3 mt-3">

                                                <h5>
                                                    {editingReviewId
                                                        ? "Edit Your Review"
                                                        : "Add Your Review"}
                                                </h5>

                                                <form onSubmit={handleSubmitReview}>

                                                    {/* Rating */}
                                                    <label className="form-label">
                                                        Rating
                                                    </label>

                                                    <select
                                                        className="form-select mb-3"
                                                        value={rating}
                                                        onChange={(e) =>
                                                            setRating(Number(e.target.value))
                                                        }
                                                        required
                                                    >
                                                        <option value={5}>
                                                            5 Stars
                                                        </option>

                                                        <option value={4}>
                                                            4 Stars
                                                        </option>

                                                        <option value={3}>
                                                            3 Stars
                                                        </option>

                                                        <option value={2}>
                                                            2 Stars
                                                        </option>

                                                        <option value={1}>
                                                            1 Star
                                                        </option>

                                                    </select>

                                                    {/* Description */}
                                                    <label className="form-label">
                                                        Your Review
                                                    </label>

                                                    <textarea
                                                        className="form-control mb-3"
                                                        rows="3"
                                                        placeholder="Write your experience..."
                                                        value={description}
                                                        onChange={(e) =>
                                                            setDescription(e.target.value)
                                                        }
                                                        required
                                                    />

                                                    {/* Form Buttons */}
                                                    <button
                                                        type="submit"
                                                        className="btn btn-success btn-sm me-2"
                                                        disabled={submitting}
                                                    >
                                                        {submitting
                                                            ? "Saving..."
                                                            : editingReviewId
                                                                ? "Update Review"
                                                                : "Submit Review"}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="btn btn-secondary btn-sm"
                                                        onClick={cancelForm}
                                                        disabled={submitting}
                                                    >
                                                        Cancel
                                                    </button>

                                                </form>

                                            </div>

                                        )}

                                    </div>

                                </div>

                            </div>
                        );
                    })

                )}

            </div>

        </div>
    );
}

export default Reviews;
