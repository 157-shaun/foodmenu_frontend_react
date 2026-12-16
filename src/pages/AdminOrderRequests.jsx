
import React, { useEffect, useState } from "react";
import api from "../axiosConfig";

function AdminOrderRequests() {

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [processingId, setProcessingId] = useState(null);

    // Fetch pending order requests
    useEffect(() => {
        fetchOrderRequests();
    }, []);

    const fetchOrderRequests = async () => {
        try {
            setLoading(true);

            const response = await api.get("/orders/admin/requests/");

            setOrders(response.data);
            setError("");

        } catch (error) {
            console.error("Error fetching order requests:", error);
            setError("Failed to load order requests.");

        } finally {
            setLoading(false);
        }
    };

    // Approve or Reject Order
    const handleOrderAction = async (orderId, action) => {

        const confirmMessage =
            action === "approve"
                ? "Are you sure you want to approve this order?"
                : "Are you sure you want to reject this order?";

        const confirmed = window.confirm(confirmMessage);

        if (!confirmed) {
            return;
        }

        try {
            setProcessingId(orderId);

            const response = await api.post(
                `/orders/admin/requests/${orderId}/action/`,
                {
                    action: action
                }
            );

            // Remove processed order from pending requests
            setOrders((previousOrders) =>
                previousOrders.filter(
                    (order) => order.id !== orderId
                )
            );

            // Update Navbar pending request badge
            window.dispatchEvent(
                new Event("orderRequestsUpdated")
            );

            if (action === "approve") {
                alert("Order approved successfully!");
            } else {
                alert("Order rejected successfully!");
            }

        } catch (error) {
            console.error("Error processing order:", error);

            alert(
                error.response?.data?.error ||
                "Failed to process order."
            );

        } finally {
            setProcessingId(null);
        }
    };

    // Format order date
    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    // Loading message
    if (loading) {
        return (
            <p className="text-center mt-5">
                Loading order requests...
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
                    onClick={fetchOrderRequests}
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="container py-5">

            {/* Page Header */}
            <div className="admin-request-header">

                <h1>Order Requests</h1>

                <p>
                    Review and manage orders placed by your customers.
                </p>

                <div className="admin-request-count">
                    <i className="bi bi-bag-check"></i>
                    {" "}
                    Pending Requests: {orders.length}
                </div>

            </div>

            {/* Order Requests */}
            {orders.length > 0 ? (

                orders.map((order) => (

                    <div
                        className="admin-order-card"
                        key={order.id}
                    >

                        {/* Order Header */}
                        <div className="admin-order-top">

                            <div>
                                <h5>
                                    Order #{order.id}
                                </h5>

                                <small>
                                    {order.invoice_number}
                                </small>
                            </div>

                            <span className="admin-pending-badge">
                                Pending
                            </span>

                        </div>

                        <hr />

                        {/* Customer Details */}
                        <div className="admin-order-section">

                            <h6>
                                <i className="bi bi-person-circle"></i>
                                {" "}Customer Details
                            </h6>

                            <p>
                                <strong>Username:</strong>{" "}
                                {order.username}
                            </p>

                            <p>
                                <strong>Name:</strong>{" "}
                                {order.full_name}
                            </p>

                            <p>
                                <strong>Phone:</strong>{" "}
                                {order.phone}
                            </p>

                            <p>
                                <strong>Address:</strong>{" "}
                                {order.address}, {order.city} - {order.pincode}
                            </p>

                        </div>

                        <hr />

                        {/* Ordered Food Items */}
                        <div className="admin-order-section">

                            <h6>
                                <i className="bi bi-basket"></i>
                                {" "}Ordered Items
                            </h6>

                            <div className="admin-order-items">

                                {order.items.map((item) => (

                                    <div
                                        className="admin-order-item"
                                        key={item.id}
                                    >

                                        <div>
                                            <strong>
                                                {item.food_name}
                                            </strong>

                                            <small>
                                                Quantity: {item.quantity}
                                            </small>
                                        </div>

                                        <span>
                                            ₹{(
                                                Number(item.price) *
                                                item.quantity
                                            ).toFixed(2)}
                                        </span>

                                    </div>

                                ))}

                            </div>

                        </div>

                        <hr />

                        {/* Order Summary */}
                        <div className="admin-order-summary">

                            <p>
                                <strong>Order Date:</strong>{" "}
                                {formatDate(order.order_date)}
                            </p>

                            <p>
                                <strong>Payment Method:</strong>{" "}
                                {order.payment_method}
                            </p>

                            <h5>
                                Grand Total: ₹
                                {Number(order.grand_total).toFixed(2)}
                            </h5>

                        </div>

                        {/* Approve and Reject Buttons */}
                        <div className="admin-order-actions">

                            <button
                                type="button"
                                className="admin-approve-btn"
                                disabled={processingId !== null}
                                onClick={() =>
                                    handleOrderAction(order.id, "approve")
                                }
                            >
                                <i className="bi bi-check-circle"></i>
                                {" "}
                                {processingId === order.id
                                    ? "Processing..."
                                    : "Approve Order"}
                            </button>

                            <button
                                type="button"
                                className="admin-reject-btn"
                                disabled={processingId !== null}
                                onClick={() =>
                                    handleOrderAction(order.id, "reject")
                                }
                            >
                                <i className="bi bi-x-circle"></i>
                                {" "}Reject Order
                            </button>

                        </div>

                    </div>

                ))

            ) : (

                /* No Pending Requests */
                <div className="admin-no-requests">

                    <i className="bi bi-inbox"></i>

                    <h3>No Pending Order Requests</h3>

                    <p>
                        There are currently no orders waiting for approval.
                    </p>

                </div>

            )}

        </div>
    );
}

export default AdminOrderRequests;
