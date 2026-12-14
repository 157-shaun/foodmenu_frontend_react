
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: "",
        password: ""
    });

    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const response = await axios.post(
                "http://127.0.0.1:8000/accounts/api/login/",
                formData
            );

            // Store JWT tokens
            localStorage.setItem("access_token", response.data.access);
            localStorage.setItem("refresh_token", response.data.refresh);

            // Store logged-in user details
            localStorage.setItem("user", JSON.stringify(response.data.user));

            // Notify Navbar about successful login
            window.dispatchEvent(new Event("authChange"));

            alert("Login successful!");

            navigate("/food-list");

        } catch (error) {
            console.error(error.response?.data);

            setError(
                error.response?.data?.detail ||
                error.response?.data?.non_field_errors?.[0] ||
                "Invalid username or password."
            );
        }
    };

    return (
        <main className="container page-section">

            <div className="form-card">

                <h1>Welcome Back!</h1>
                <p>Login to your FoodMenu account.</p>

                {error && (
                    <p className="error-message">{error}</p>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="form-group">
                        <label htmlFor="username">Username</label>

                        <input
                            type="text"
                            id="username"
                            name="username"
                            placeholder="Enter your username"
                            value={formData.username}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>

                        <input
                            type="password"
                            id="password"
                            name="password"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-actions">
                        <button type="submit" className="btn">
                            Login
                        </button>
                    </div>

                </form>

                <hr />

                <p>
                    Don't have an account?{" "}
                    <Link to="/register">Register here</Link>
                </p>

            </div>

        </main>
    );
}

export default Login;
