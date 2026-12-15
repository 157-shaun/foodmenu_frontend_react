
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar() {
    const navigate = useNavigate();

    const [user, setUser] = useState(() => {
        return JSON.parse(localStorage.getItem("user") || "null");
    });

    useEffect(() => {
        const updateUser = () => {
            setUser(JSON.parse(localStorage.getItem("user") || "null"));
        };

        window.addEventListener("authChange", updateUser);

        return () => {
            window.removeEventListener("authChange", updateUser);
        };
    }, []);

    const isAuthenticated = !!user;
    const isAdmin = user?.is_superuser === true;

    const handleLogout = () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("user");

        setUser(null);

        // Notify other components about logout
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
                                    <Link to="/cart">
                                        <i className="bi bi-cart"></i> Cart
                                    </Link>
                                    <Link to="/reviews">Reviews</Link>
                                </>
                            )}

                            <button type="button" onClick={handleLogout}>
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
