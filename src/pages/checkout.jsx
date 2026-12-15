
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../axiosConfig";

function Checkout() {
    const navigate = useNavigate();

    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        full_name: "",
        phone: "",
        address: "",
        city: "",
        pincode: "",
        payment_method: ""
    });

    useEffect(() => {
        fetchCart();
    }, []);

    const fetchCart = async () => {
        try {
            setLoading(true);

            const response = await api.get("/orders/cart/");
            setCart(response.data);

        } catch (error) {
            console.error("Error fetching cart:", error);
            alert("Unable to load your cart.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!cart || cart.items.length === 0) {
            alert("Your cart is empty!");
            return;
        }

        // Online Payment: navigate to simulated payment page
        if (formData.payment_method === "Online Payment") {
            navigate("/payment", {
                state: {
                    checkoutData: formData,
                    grandTotal: cart.grand_total
                }
            });

            return;
        }

        // Cash on Delivery: create order directly
        try {
            setSubmitting(true);

            const response = await api.post(
                "/orders/checkout/",
                formData
            );

            // Update cart count in Navbar
            window.dispatchEvent(new Event("cartUpdated"));

            alert(
                `Order placed successfully!\n\n` +
                `Invoice Number: ${response.data.invoice_number}\n` +
                `Grand Total: ₹${response.data.grand_total}`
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

    if (loading) {
        return (
            <div className="container py-5">
                Loading checkout...
            </div>
        );
    }

    if (!cart || cart.items.length === 0) {
        return (
            <div className="container py-5 text-center">
                <h3>Your cart is empty!</h3>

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
                                    placeholder="Enter your phone number"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    maxLength={15}
                                    required
                                />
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
                                    <strong>{item.food_name}</strong>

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
                            onClick={() => navigate("/cart")}
                        >
                            Back to Cart
                        </button>

                    </div>
                </div>

            </div>
        </div>
    );
}

export default Checkout;
