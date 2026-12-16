
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../axiosConfig";

function Checkout() {
    const navigate = useNavigate();
    const location = useLocation();

    // Buy Now data received from FoodDetail
    const buyNowData = location.state?.buyNow;

    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        full_name: "",
        phone: "",
        address: "",
        city: "",
        pincode: "",
        payment_method: ""
    });

    // Fetch cart or selected Buy Now food
    useEffect(() => {
        const fetchCheckoutData = async () => {
            try {
                setLoading(true);

                if (buyNowData) {
                    // Fetch selected food for Buy Now
                    const response = await api.get(
                        `/api/foods/${buyNowData.foodId}/detail/`
                    );

                    const food = response.data;

                    const quantity = Number(buyNowData.quantity);
                    const total = Number(food.price) * quantity;

                    setCart({
                        items: [
                            {
                                id: food.id,
                                food_name: food.name,
                                price: food.price,
                                quantity: quantity,
                                total: total
                            }
                        ],
                        grand_total: total
                    });

                } else {
                    // Normal cart checkout
                    const response = await api.get("/orders/cart/");

                    setCart(response.data);
                }

            } catch (error) {
                console.error("Error fetching checkout data:", error);
                alert("Unable to load checkout details.");
            } finally {
                setLoading(false);
            }
        };

        fetchCheckoutData();

    }, [buyNowData?.foodId, buyNowData?.quantity]);

    // Handle form changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        // Allow only digits and maximum 10 digits for phone number
        if (name === "phone") {
            setFormData({
                ...formData,
                phone: value.replace(/\D/g, "").slice(0, 10)
            });
            return;
        }

        setFormData({
            ...formData,
            [name]: value
        });
    };

    // Submit checkout
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!cart || cart.items.length === 0) {
            alert("No food items available for checkout!");
            return;
        }

        // Validate phone number
        if (!/^[0-9]{10}$/.test(formData.phone)) {
            alert("Phone number must contain exactly 10 digits.");
            return;
        }

        // Online Payment
        if (formData.payment_method === "Online Payment") {
            navigate("/payment", {
                state: {
                    checkoutData: formData,
                    grandTotal: cart.grand_total,
                    buyNow: buyNowData || null
                }
            });

            return;
        }

        // Cash on Delivery
        try {
            setSubmitting(true);

            let response;

            if (buyNowData) {
                // Buy Now checkout
                response = await api.post(
                    "/orders/buy-now/",
                    {
                        ...formData,
                        food_id: buyNowData.foodId,
                        quantity: buyNowData.quantity
                    }
                );

            } else {
                // Normal cart checkout
                response = await api.post(
                    "/orders/checkout/",
                    formData
                );

                // Update cart count in Navbar
                window.dispatchEvent(new Event("cartUpdated"));
            }

            alert(
                `Order request sent successfully!\n\n` +
                `Invoice Number: ${response.data.invoice_number}\n` +
                `Grand Total: ₹${response.data.grand_total}\n\n` +
                `Your order is waiting for admin approval.`
            );

            navigate("/food-list");

        } catch (error) {
            console.error("Checkout error:", error);

            const message =
                error.response?.data?.error ||
                error.response?.data?.message ||
                "Something went wrong. Please try again.";

            alert(message);

        } finally {
            setSubmitting(false);
        }
    };

    // Loading message
    if (loading) {
        return (
            <div className="container py-5">
                Loading checkout...
            </div>
        );
    }

    // Empty cart or missing Buy Now food
    if (!cart || cart.items.length === 0) {
        return (
            <div className="container py-5 text-center">
                <h3>
                    {buyNowData
                        ? "Unable to load selected food!"
                        : "Your cart is empty!"}
                </h3>

                <button
                    className="btn btn-primary mt-3"
                    onClick={() => navigate("/food-list")}
                >
                    Continue Shopping
                </button>
            </div>
        );
    }

    return (
        <div className="container py-5 checkout-page">

            <h1 className="mb-3">Checkout</h1>

            <p className="mb-4">
                Please enter your delivery details.
            </p>

            <div className="row g-4">

                {/* Delivery Details */}
                <div className="col-md-7">

                    <div className="checkout-section">

                        <h4>Delivery Details</h4>

                        <form onSubmit={handleSubmit}>

                            <div className="mb-3">
                                <label className="form-label">
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    name="full_name"
                                    className="form-control"
                                    placeholder="Enter your full name"
                                    value={formData.full_name}
                                    onChange={handleChange}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">
                                    Phone Number
                                </label>

                                <input
                                    type="tel"
                                    name="phone"
                                    className="form-control"
                                    placeholder="Enter 10-digit phone number"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    inputMode="numeric"
                                    pattern="[0-9]{10}"
                                    minLength={10}
                                    maxLength={10}
                                    title="Phone number must contain exactly 10 digits."
                                    required
                                />

                                <small className="text-muted">
                                    Enter exactly 10 digits.
                                </small>
                            </div>

                            <div className="mb-3">
                                <label className="form-label">
                                    Delivery Address
                                </label>

                                <textarea
                                    name="address"
                                    className="form-control"
                                    placeholder="House name, street, area"
                                    value={formData.address}
                                    onChange={handleChange}
                                    rows="3"
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">
                                    City
                                </label>

                                <input
                                    type="text"
                                    name="city"
                                    className="form-control"
                                    placeholder="Enter your city"
                                    value={formData.city}
                                    onChange={handleChange}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">
                                    PIN Code
                                </label>

                                <input
                                    type="text"
                                    name="pincode"
                                    className="form-control"
                                    placeholder="Enter PIN code"
                                    value={formData.pincode}
                                    onChange={handleChange}
                                    maxLength={10}
                                    required
                                />
                            </div>

                            <div className="mb-4">
                                <label className="form-label">
                                    Payment Method
                                </label>

                                <select
                                    name="payment_method"
                                    className="form-select"
                                    value={formData.payment_method}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">
                                        Select payment method
                                    </option>

                                    <option value="Cash on Delivery">
                                        Cash on Delivery
                                    </option>

                                    <option value="Online Payment">
                                        Online Payment
                                    </option>
                                </select>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary w-100"
                                disabled={submitting}
                            >
                                {submitting
                                    ? "Placing Order..."
                                    : "Continue"}
                            </button>

                        </form>

                    </div>
                </div>

                {/* Order Summary */}
                <div className="col-md-5">

                    <div className="checkout-section">

                        <h4>Order Summary</h4>

                        {cart.items.map((item) => (

                            <div
                                key={item.id}
                                className="d-flex justify-content-between mb-3"
                            >

                                <div>
                                    <strong>
                                        {item.food_name}
                                    </strong>

                                    <div className="text-muted small">
                                        ₹{item.price} × {item.quantity}
                                    </div>
                                </div>

                                <strong>
                                    ₹{Number(item.total).toFixed(2)}
                                </strong>

                            </div>

                        ))}

                        <hr />

                        <div className="d-flex justify-content-between">
                            <h5>Total</h5>

                            <h5 className="text-danger">
                                ₹{Number(cart.grand_total).toFixed(2)}
                            </h5>
                        </div>

                        <button
                            className="btn btn-outline-secondary w-100 mt-3"
                            onClick={() => navigate(
                                buyNowData
                                    ? `/food-detail/${buyNowData.foodId}`
                                    : "/cart"
                            )}
                        >
                            Back
                        </button>

                    </div>
                </div>

            </div>
        </div>
    );
}

export default Checkout;
