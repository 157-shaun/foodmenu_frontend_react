
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../axiosConfig";

function FoodDetail() {
    const { foodId } = useParams();
    const navigate = useNavigate();

    const [food, setFood] = useState(null);
    const [category, setCategory] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        const fetchFoodDetails = async () => {
            try {
                const response = await api.get(
                    `/api/foods/${foodId}/detail/`
                );

                setFood(response.data);

                // Fetch category name
                const categoryResponse = await api.get(
                    "/api/categories/"
                );

                const selectedCategory = categoryResponse.data.find(
                    (item) => item.id === response.data.category
                );

                setCategory(selectedCategory?.category || "Unknown");

            } catch (error) {
                console.error("Error fetching food details:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchFoodDetails();
    }, [foodId]);

    // Increase quantity
    const increaseQuantity = () => {
        setQuantity((prev) => prev + 1);
    };

    // Decrease quantity
    const decreaseQuantity = () => {
        setQuantity((prev) => Math.max(1, prev - 1));
    };

    // Add food to cart
    const addToCart = async () => {
        try {
            setAdding(true);

            const response = await api.post("/orders/cart/add/", {
                food_id: food.id,
                quantity: quantity
            });

            window.dispatchEvent(new Event("cartUpdated"));

            alert(response.data.message);

        } catch (error) {
            console.error("Error adding food to cart:", error);

            if (error.response?.status === 401) {
                alert("Please login to add food to cart.");
            } else {
                alert(
                    error.response?.data?.error ||
                    "Failed to add food to cart."
                );
            }

        } finally {
            setAdding(false);
        }
    };

    // Buy Now
    const buyNow = () => {
        navigate("/checkout", {
            state: {
                buyNow: {
                    foodId: food.id,
                    quantity: quantity
                }
            }
        });
    };

    if (loading) {
        return (
            <div className="container mt-5 text-center">
                <h4>Loading food details...</h4>
            </div>
        );
    }

    if (!food) {
        return (
            <div className="container mt-5 text-center">
                <h4>Food not found!</h4>
            </div>
        );
    }

    const totalPrice = Number(food.price) * quantity;

    const imageUrl = food.image
        ? food.image.startsWith("http")
            ? food.image
            : `http://127.0.0.1:8000${food.image}`
        : null;

    return (
        <div className="container mt-5">
            <div className="row">

                {/* Food Image */}
                <div className="col-md-6 mb-4">
                    {imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={food.name}
                            className="food-detail-image"
                        />
                    ) : (
                        <div
                            className="bg-light rounded d-flex justify-content-center align-items-center"
                            style={{ height: "400px" }}
                        >
                            <h5>No Image Available</h5>
                        </div>
                    )}
                </div>

                {/* Food Details */}
                <div className="col-md-6">

                    <h2 className="mb-3">{food.name}</h2>

                    <p>
                        <strong>Category:</strong> {category}
                    </p>

                    <p>
                        <strong>Availability:</strong>{" "}
                        {food.is_available ? (
                            <span className="text-success">
                                Available
                            </span>
                        ) : (
                            <span className="text-danger">
                                Not Available
                            </span>
                        )}
                    </p>

                    {food.is_available && (
                        <>
                            {/* Quantity Selector */}
                            <div className="d-flex align-items-center gap-3 mt-4">
                                <strong>Quantity:</strong>

                                <button
                                    className="btn btn-outline-secondary"
                                    onClick={decreaseQuantity}
                                    disabled={quantity === 1}
                                >
                                    -
                                </button>

                                <span className="fw-bold">
                                    {quantity}
                                </span>

                                <button
                                    className="btn btn-outline-secondary"
                                    onClick={increaseQuantity}
                                >
                                    +
                                </button>
                            </div>

                            {/* Total Price */}
                            <div className="mt-4">
                                <h5>
                                    Total Price:
                                    <span className="text-success ms-2">
                                        ₹{totalPrice.toFixed(2)}
                                    </span>
                                </h5>
                            </div>

                            {/* Action Buttons */}
                            <div className="d-flex gap-3 mt-4">

                                <button
                                    className="btn btn-primary"
                                    onClick={addToCart}
                                    disabled={adding}
                                >
                                    <i className="bi bi-cart3 me-2"></i>
                                    {adding ? "Adding..." : "Add to Cart"}
                                </button>

                                <button
                                    className="btn btn-success"
                                    onClick={buyNow}
                                >
                                    Buy Now
                                </button>

                            </div>
                        </>
                    )}

                </div>
            </div>
        </div>
    );
}

export default FoodDetail;
