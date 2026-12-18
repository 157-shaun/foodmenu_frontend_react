
import { useEffect, useState } from "react";
import api from "../axiosConfig";

function AdminUsers() {

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deletingId, setDeletingId] = useState(null);

    // Fetch all registered users
    const fetchUsers = async () => {
        try {
            const response = await api.get("/accounts/api/users/");
            setUsers(response.data);

        } catch (error) {
            console.error("Fetch users error:", error);
            setError("Unable to load registered users.");

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // Delete a user
    const handleDelete = async (userId, username) => {

        const confirmDelete = window.confirm(
            `Are you sure you want to delete ${username}'s account? This action cannot be undone.`
        );

        if (!confirmDelete) return;

        try {
            setDeletingId(userId);
            setError("");

            await api.delete(
                `/accounts/api/users/delete/${userId}/`
            );

            setUsers(prevUsers =>
                prevUsers.filter(user => user.id !== userId)
            );

            alert(`${username} deleted successfully!`);

        } catch (error) {
            console.error("Delete user error:", error);
            setError("Unable to delete user. Please try again.");

        } finally {
            setDeletingId(null);
        }
    };

    if (loading) {
        return (
            <div className="container py-5 admin-users-container">
                Loading registered users...
            </div>
        );
    }

    return (
        <div className="container py-5 admin-users-container">

            <div className="admin-users-header">

                <h2>Manage Registered Users</h2>

                <p className="admin-users-count mb-0">
                    Total Registered Users: <strong>{users.length}</strong>
                </p>

            </div>

            {error && (
                <p className="error-message">{error}</p>
            )}

            {users.length === 0 ? (

                <div className="alert alert-info admin-users-empty">
                    No registered users found.
                </div>

            ) : (

                <div className="table-responsive admin-users-table-wrapper">

                    <table className="table table-bordered table-hover align-middle admin-users-table">

                        <thead className="table-dark">
                            <tr>
                                <th>ID</th>
                                <th>Username</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {users.map(user => (
                                <tr key={user.id}>

                                    <td>{user.id}</td>

                                    <td>{user.username}</td>

                                    <td>{user.email || "-"}</td>

                                    <td>{user.phone || "-"}</td>

                                    <td>
                                        <button
                                            className="btn btn-danger btn-sm admin-user-delete-btn"
                                            onClick={() =>
                                                handleDelete(
                                                    user.id,
                                                    user.username
                                                )
                                            }
                                            disabled={deletingId !== null}
                                        >
                                            {deletingId === user.id
                                                ? "Deleting..."
                                                : "Delete"}
                                        </button>
                                    </td>

                                </tr>
                            ))}
                        </tbody>

                    </table>

                </div>
            )}

        </div>
    );
}

export default AdminUsers;
