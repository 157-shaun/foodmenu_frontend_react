import { useEffect, useState } from "react";
import api from "../axiosConfig";

function OrderHistory() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(null);
    const [deleting, setDeleting] = useState(null);

    // Fetch order history
    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await api.get("/orders/history/");
                setOrders(response.data);
            } catch (error) {
                console.error("Error fetching order history:", error);
                alert("Unable to load order history.");
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    // Download invoice PDF
    const downloadInvoice = async (order) => {
        try {
            setDownloading(order.id);

            const response = await api.get(
                `/orders/invoice/${order.id}/`,
                {
                    responseType: "blob"
                }
            );

            const pdfUrl = window.URL.createObjectURL(
                new Blob([response.data], {
                    type: "application/pdf"
                })
            );

            const link = document.createElement("a");
            link.href = pdfUrl;
            link.download = `invoice-${order.invoice_number}.pdf`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(pdfUrl);

        } catch (error) {
            console.error("Invoice download error:", error);
            alert("Unable to download invoice.");
        } finally {
            setDownloading(null);
        }
    };

    // Delete order
    const deleteOrder = async (order) => {
        const confirmDelete = window.confirm(
            `Are you sure you want to permanently delete order ${order.invoice_number}?`
        );

        if (!confirmDelete) {
            return;
        }

        try {
            setDeleting(order.id);

            await api.delete(`/orders/delete/${order.id}/`);

            setOrders((previousOrders) =>
                previousOrders.filter((item) => item.id !== order.id)
            );

            alert("Order deleted successfully!");

        } catch (error) {
            console.error("Delete order error:", error);
            alert("Unable to delete order.");
        } finally {
            setDeleting(null);
        }
    };

    if (loading) {
        return (
            <div className="container py-5 text-center">
                <h4>Loading order history...</h4>
            </div>
        );
    }

    return (
        <div className="container py-5">

            <h2 className="fw-bold mb-4">My Order History</h2>

            {orders.length === 0 ? (
                <div className="text-center py-5">
                    <h4>No orders found!</h4>
                    <p className="text-muted">
                        Your previous orders will appear here.
                    </p>
                </div>
            ) : (

                orders.map((order) => (

                    <div
                        className="card shadow-sm mb-4"
                        key={order.id}
                    >
                        <div className="card-body">

                            <div className="d-flex justify-content-between flex-wrap gap-3 mb-3">

                                <div>
                                    <h5 className="fw-bold">
                                        {order.invoice_number}
                                    </h5>

                                    <small className="text-muted">
                                        {new Date(order.order_date).toLocaleString()}
                                    </small>
                                </div>

                                <div className="d-flex flex-wrap gap-2">

                                    <button
                                        className="btn btn-outline-primary"
                                        onClick={() => downloadInvoice(order)}
                                        disabled={
                                            downloading === order.id ||
                                            deleting === order.id
                                        }
                                    >
                                        <i className="bi bi-file-earmark-pdf me-2"></i>

                                        {downloading === order.id
                                            ? "Downloading..."
                                            : "Download Invoice"}
                                    </button>

                                    <button
                                        className="btn btn-outline-danger"
                                        onClick={() => deleteOrder(order)}
                                        disabled={
                                            deleting === order.id ||
                                            downloading === order.id
                                        }
                                    >
                                        <i className="bi bi-trash me-2"></i>

                                        {deleting === order.id
                                            ? "Deleting..."
                                            : "Delete Order"}
                                    </button>

                                </div>

                            </div>

                            <hr />

                            <h6 className="fw-bold">Ordered Items</h6>

                            {order.items.map((item) => (
                                <div
                                    key={item.id}
                                    className="d-flex justify-content-between mb-2"
                                >
                                    <span>
                                        {item.food_name} × {item.quantity}
                                    </span>

                                    <span>
                                        ₹{(
                                            Number(item.price) *
                                            item.quantity
                                        ).toFixed(2)}
                                    </span>
                                </div>
                            ))}

                            <hr />

                            <div className="row">

                                <div className="col-md-6">
                                    <p>
                                        <strong>Customer:</strong>{" "}
                                        {order.full_name}
                                    </p>

                                    <p>
                                        <strong>Payment:</strong>{" "}
                                        {order.payment_method}
                                    </p>
                                </div>

                                <div className="col-md-6 text-md-end">
                                    <h5 className="fw-bold text-danger">
                                        Total: ₹{Number(order.grand_total).toFixed(2)}
                                    </h5>
                                </div>

                            </div>

                        </div>
                    </div>

                ))
            )}

        </div>
    );
}

export default OrderHistory;