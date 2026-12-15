
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../axiosConfig";

function Cart() {
    const navigate = useNavigate();

    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updatingItem, setUpdatingItem] = useState(null);

    // Fetch cart details
    const fetchCart = async () => {
        try {
            const response = await api.get("/orders/cart/");
            setCart(response.data);
        } catch (error) {
            console.error("Error fetching cart:", error);

            if (error.response?.status === 401) {
                alert("Please login to view your cart.");
                navigate("/login");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    // Update quantity
    const updateQuantity = async (itemId, quantity) => {
        if (quantity < 1) return;

        try {
            setUpdatingItem(itemId);

            const response = await api.put(
                `/orders/cart/update/${itemId}/`,
                { quantity }
            );

            setCart(response.data.cart);

            // Update cart count in Navbar
            window.dispatchEvent(new Event("cartUpdated"));

        } catch (error) {
            console.error("Error updating quantity:", error);
            alert("Failed to update quantity.");
        } finally {
            setUpdatingItem(null);
        }
    };

    // Remove cart item
    const removeItem = async (itemId) => {
        const confirmRemove = window.confirm(
            "Are you sure you want to remove this item?"
        );

        if (!confirmRemove) return;

        try {
            setUpdatingItem(itemId);

            const response = await api.delete(
                `/orders/cart/remove/${itemId}/`
            );

            setCart(response.data.cart);

            // Update cart count in Navbar
            window.dispatchEvent(new Event("cartUpdated"));

            alert(response.data.message);

        } catch (error) {
            console.error("Error removing item:", error);
            alert("Failed to remove item.");
        } finally {
            setUpdatingItem(null);
        }
    };

    if (loading) {
        return (
            <div className="container mt-5 text-center">
                <h4>Loading your cart...</h4>
            </div>
        );
    }

    if (!cart) {
        return (
            <div className="container mt-5 text-center">
                <h4>Unable to load cart.</h4>
            </div>
        );
    }

    return (
        <div className="container py-5">

            <h2 className="fw-bold mb-4">My Shopping Cart</h2>

            {cart.items.length > 0 ? (

                <div className="row g-5">

                    {/* Cart Items */}
                    <div className="col-lg-8">

                        {cart.items.map((item) => {

                            const imageUrl = item.image
                                ? item.image.startsWith("http")
                                    ? item.image
                                    : `http://127.0.0.1:8000${item.image}`
                                : null;

                            return (
                                <div
                                    className="cart-item mb-4 pb-4"
                                    key={item.id}
                                >

                                    <div className="row align-items-center">

                                        {/* Food Image */}
                                        <div className="col-md-3">

                                            {imageUrl ? (
                                                <img
                                                    src={imageUrl}
                                                    className="img-fluid rounded"
                                                    alt={item.food_name}
                                                />
                                            ) : (
                                                <div className="no-image">
                                                    No Image
                                                </div>
                                            )}

                                        </div>

                                        {/* Food Details */}
                                        <div className="col-md-4">

                                            <h5 className="fw-bold">
                                                {item.food_name}
                                            </h5>

                                            <p className="text-muted mb-3">
                                                ₹{Number(item.price).toFixed(2)} each
                                            </p>

                                            {/* Quantity Controls */}
                                            <div className="d-flex align-items-center gap-2">

                                                <button
                                                    className="btn btn-outline-secondary btn-sm"
                                                    onClick={() =>
                                                        updateQuantity(
                                                            item.id,
                                                            item.quantity - 1
                                                        )
                                                    }
                                                    disabled={
                                                        item.quantity === 1 ||
                                                        updatingItem === item.id
                                                    }
                                                >
                                                    −
                                                </button>

                                                <span className="fw-bold">
                                                    {item.quantity}
                                                </span>

                                                <button
                                                    className="btn btn-outline-secondary btn-sm"
                                                    onClick={() =>
                                                        updateQuantity(
                                                            item.id,
                                                            item.quantity + 1
                                                        )
                                                    }
                                                    disabled={updatingItem === item.id}
                                                >
                                                    +
                                                </button>

                                            </div>

                                        </div>

                                        {/* Price and Remove */}
                                        <div className="col-md-5 text-md-end">

                                            <h5 className="food-price fw-bold">
                                                ₹{Number(item.total).toFixed(2)}
                                            </h5>

                                            <button
                                                className="btn btn-danger btn-sm mt-2"
                                                onClick={() => removeItem(item.id)}
                                                disabled={updatingItem === item.id}
                                            >
                                                <i className="bi bi-trash"></i>
                                                {" "}Remove
                                            </button>

                                        </div>

                                    </div>

                                </div>
                            );
                        })}

                    </div>

                    {/* Cart Summary */}
                    <div className="col-lg-4">

                        <div className="cart-summary">

                            <h4 className="fw-bold mb-3">
                                Cart Summary
                            </h4>

                            <hr />

                            <div className="d-flex justify-content-between">

                                <strong>Total:</strong>

                                <strong className="food-price">
                                    ₹{Number(cart.grand_total).toFixed(2)}
                                </strong>

                            </div>

                            <button
                                className="btn btn-primary w-100 mt-4"
                                onClick={() => navigate("/checkout")}
                            >
                                Proceed to Checkout
                            </button>

                            <button
                                className="btn btn-outline-secondary w-100 mt-2"
                                onClick={() => navigate("/food-list")}
                            >
                                Continue Shopping
                            </button>

                        </div>

                    </div>

                </div>

            ) : (

                /* Empty Cart */
                <div className="text-center py-5">

                    <h4>Your cart is empty!</h4>

                    <p className="text-muted">
                        Add some delicious food to your cart.
                    </p>

                    <button
                        className="btn btn-primary"
                        onClick={() => navigate("/food-list")}
                    >
                        Explore Food Menu
                    </button>

                </div>

            )}

        </div>
    );
}

export default Cart;
