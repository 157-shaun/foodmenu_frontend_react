
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../axiosConfig";

function Payment() {
    const navigate = useNavigate();
    const location = useLocation();

    const checkoutData = location.state?.checkoutData;
    const grandTotal = location.state?.grandTotal;
    const buyNowData = location.state?.buyNow;

    const [submitting, setSubmitting] = useState(false);
    const [cardNumber, setCardNumber] = useState("");
    const [expiryDate, setExpiryDate] = useState("");

    const handlePayment = async (e) => {
        e.preventDefault();

        if (!checkoutData || grandTotal === undefined) {
            alert("Checkout details not found. Please try again.");
            navigate("/checkout");
            return;
        }

        try {
            setSubmitting(true);

            let response;

            // Buy Now checkout
            if (buyNowData) {

                response = await api.post(
                    "/orders/buy-now/",
                    {
                        ...checkoutData,
                        food_id: buyNowData.foodId,
                        quantity: buyNowData.quantity
                    }
                );

            } else {

                // Normal cart checkout
                response = await api.post(
                    "/orders/checkout/",
                    checkoutData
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
            console.error("Payment error:", error);

            const message =
                error.response?.data?.error ||
                error.response?.data?.message ||
                "Payment failed. Please try again.";

            alert(message);

        } finally {
            setSubmitting(false);
        }
    };

    // Format expiry date
    const handleExpiryChange = (e) => {
        let value = e.target.value.replace(/\D/g, "").slice(0, 4);

        if (value.length > 2) {
            value = value.slice(0, 2) + "/" + value.slice(2);
        }

        setExpiryDate(value);
    };

    if (!checkoutData || grandTotal === undefined) {
        return (
            <div className="container py-5 text-center">
                <h3>Checkout details not found.</h3>

                <button
                    className="btn btn-primary mt-3"
                    onClick={() => navigate("/checkout")}
                >
                    Return to Checkout
                </button>
            </div>
        );
    }

    return (
        <div className="container py-5">

            <div className="payment-container">

                <div className="payment-header">
                    <h2>Online Payment</h2>
                    <p>Enter your card details to continue.</p>
                </div>

                <div className="payment-amount">
                    <span>Payment Amount</span>

                    <h2>
                        ₹{Number(grandTotal).toFixed(2)}
                    </h2>
                </div>

                <form onSubmit={handlePayment}>

                    <div className="mb-3">
                        <label className="form-label">
                            Cardholder Name
                        </label>

                        <input
                            type="text"
                            className="form-control"
                            placeholder="Enter cardholder name"
                            autoComplete="off"
                            maxLength={100}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">
                            Card Number
                        </label>

                        <input
                            type="text"
                            className="form-control"
                            placeholder="Enter card number"
                            value={cardNumber}
                            onChange={(e) =>
                                setCardNumber(
                                    e.target.value.replace(/\D/g, "").slice(0, 16)
                                )
                            }
                            inputMode="numeric"
                            autoComplete="off"
                            maxLength={16}
                            minLength={16}
                            pattern="[0-9]{16}"
                            title="Please enter exactly 16 digits."
                            required
                        />
                    </div>

                    <div className="row">

                        <div className="col-6 mb-3">
                            <label className="form-label">
                                Expiry Date
                            </label>

                            <input
                                type="text"
                                className="form-control"
                                placeholder="MM/YY"
                                value={expiryDate}
                                onChange={handleExpiryChange}
                                maxLength={5}
                                pattern="(0[1-9]|1[0-2])/[0-9]{2}"
                                title="Enter expiry date in MM/YY format."
                                required
                            />
                        </div>

                        <div className="col-6 mb-3">
                            <label className="form-label">
                                CVV
                            </label>

                            <input
                                type="password"
                                className="form-control"
                                placeholder="CVV"
                                inputMode="numeric"
                                autoComplete="off"
                                maxLength={4}
                                pattern="[0-9]{3,4}"
                                required
                            />
                        </div>

                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary w-100 mt-3"
                        disabled={submitting}
                    >
                        {submitting
                            ? "Processing..."
                            : "Pay Now"}
                    </button>

                    <button
                        type="button"
                        className="btn btn-outline-secondary w-100 mt-3"
                        onClick={() =>
                            navigate("/checkout", {
                                state: buyNowData
                                    ? { buyNow: buyNowData }
                                    : undefined
                            })
                        }
                        disabled={submitting}
                    >
                        Cancel Payment
                    </button>

                </form>

            </div>
        </div>
    );
}

export default Payment;
