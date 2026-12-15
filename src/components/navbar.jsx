
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../axiosConfig";

function Navbar() {
    const navigate = useNavigate();

    const [user, setUser] = useState(() => {
        return JSON.parse(localStorage.getItem("user") || "null");
    });

    const [cartCount, setCartCount] = useState(0);

    // Fetch cart item count
    const fetchCartCount = async () => {
        if (!localStorage.getItem("access_token")) {
            setCartCount(0);
            return;
        }

        try {
            const response = await api.get("/orders/cart/");

            const count = response.data.items.reduce(
                (total, item) => total + item.quantity,
                0
            );

            setCartCount(count);

        } catch (error) {
            console.error("Error fetching cart count:", error);
        }
    };

    useEffect(() => {
        const updateUser = () => {
            const currentUser = JSON.parse(
                localStorage.getItem("user") || "null"
            );

            setUser(currentUser);

            if (!currentUser) {
                setCartCount(0);
            } else {
                fetchCartCount();
            }
        };

        // Initial cart count
        fetchCartCount();

        window.addEventListener("authChange", updateUser);
        window.addEventListener("cartUpdated", fetchCartCount);

        return () => {
            window.removeEventListener("authChange", updateUser);
            window.removeEventListener("cartUpdated", fetchCartCount);
        };
    }, []);

    const isAuthenticated = !!user;
    const isAdmin = user?.is_superuser === true;

    const handleLogout = () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("user");

        setUser(null);
        setCartCount(0);

        window.dispatchEvent(new Event("authChange"));

        alert("Logged out successfully!");
        navigate("/login");
    };

    return (
        <nav className="navbar">
            <div className="navbar-inner">

                <Link to="/" className="brand">
                    Food<span>Menu</span>
                </Link>

                <div className="nav-links">

                    <Link to="/">Home</Link>
                    <Link to="/food-list">Explore Food</Link>

                    {isAuthenticated ? (
                        <>
                            {isAdmin ? (
                                <>
                                    <Link to="/add-food">Add Food</Link>

                                    <Link to="/admin-reviews">
                                        View Reviews
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link
                                        to="/cart"
                                        className="cart-link"
                                    >
                                        <i className="bi bi-cart"></i> Cart

                                        {cartCount > 0 && (
                                            <span className="cart-badge">
                                                {cartCount}
                                            </span>
                                        )}
                                    </Link>
                                    
                                    <Link to="/order-history">My Orders</Link>

                                    <Link to="/reviews">Reviews</Link>
                                </>
                            )}

                            <button
                                type="button"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/register">Register</Link>
                            <Link to="/login">Login</Link>
                        </>
                    )}

                </div>
            </div>
        </nav>
    );
}

export default Navbar;
