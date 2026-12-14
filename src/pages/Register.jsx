
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
        confirm_password: ""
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

        if (formData.password !== formData.confirm_password) {
            setError("Passwords do not match!");
            return;
        }

        try {
            const response = await axios.post(
                "http://127.0.0.1:8000/accounts/api/register/",
                formData
            );

            alert(response.data.message);

            navigate("/login");

        } catch (error) {
            console.error(error.response?.data);

            const errors = error.response?.data;

            if (errors?.username) {
                setError(errors.username[0]);
            } else if (errors?.email) {
                setError(errors.email[0]);
            } else if (errors?.confirm_password) {
                setError(errors.confirm_password[0]);
            } else if (errors?.password) {
                setError(errors.password[0]);
            } else {
                setError("Registration failed. Please try again.");
            }
        }
    };

    return (
        <main className="container page-section">
            <div className="form-card">

                <h1>Create Account</h1>
                <p>Join FoodMenu and explore delicious food.</p>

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
                            placeholder="Enter username"
                            value={formData.username}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            placeholder="Enter email"
                            value={formData.email}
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
                            placeholder="Create password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirm_password">Confirm Password</label>
                        <input
                            type="password"
                            id="confirm_password"
                            name="confirm_password"
                            placeholder="Confirm password"
                            value={formData.confirm_password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-actions">
                        <button type="submit" className="btn">
                            Create Account
                        </button>
                    </div>

                </form>

                <hr />

                <p>
                    Already have an account?{" "}
                    <Link to="/login">Login here</Link>
                </p>

            </div>
        </main>
    );
}

export default Register;
