
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../axiosConfig";

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: "",
        email: "",
        phone: "",
        password: "",
        confirm_password: ""
    });

    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!/^[0-9]{10}$/.test(formData.phone)) {
            setError("Phone number must contain exactly 10 digits.");
            return;
        }

        if (formData.password !== formData.confirm_password) {
            setError("Passwords do not match!");
            return;
        }

        try {
            const response = await api.post(
                "/accounts/api/register/",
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
            } else if (errors?.phone) {
                setError(errors.phone[0]);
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
                        <label htmlFor="phone">Phone Number</label>
                        <input
                            type="tel"
                            id="phone"
                            name="phone"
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
                        <label htmlFor="confirm_password">
                            Confirm Password
                        </label>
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
