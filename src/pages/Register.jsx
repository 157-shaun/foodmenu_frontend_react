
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
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Password validation conditions
    const passwordChecks = {
        length: formData.password.length >= 8,
        uppercase: /[A-Z]/.test(formData.password),
        lowercase: /[a-z]/.test(formData.password),
        number: /[0-9]/.test(formData.password),
        special: /[^A-Za-z0-9]/.test(formData.password)
    };

    const passwordStrength = Object.values(passwordChecks).filter(Boolean).length;

    const passwordIsValid = passwordStrength === 5;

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

        // Validate email format and lowercase letters
        const email = formData.email.trim();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            /[A-Z]/.test(email) ||
            !emailPattern.test(email)
        ) {
            setError("Invalid email format.");
            return;
        }

        if (!/^[0-9]{10}$/.test(formData.phone)) {
            setError("Phone number must contain exactly 10 digits.");
            return;
        }

        if (!passwordIsValid) {
            setError("Please satisfy all password requirements.");
            return;
        }

        if (formData.password !== formData.confirm_password) {
            setError("Passwords do not match!");
            return;
        }

        try {
            setSubmitting(true);

            const response = await api.post(
                "/accounts/api/register/",
                {
                    ...formData,
                    email: email
                }
            );

            alert(response.data.message);
            navigate("/login");

        } catch (error) {
            console.error(error.response?.data);

            const errors = error.response?.data;

            if (errors?.username) {
                setError(
                    Array.isArray(errors.username)
                        ? errors.username[0]
                        : errors.username
                );
            } else if (errors?.email) {
                setError(
                    Array.isArray(errors.email)
                        ? errors.email[0]
                        : errors.email
                );
            } else if (errors?.phone) {
                setError(
                    Array.isArray(errors.phone)
                        ? errors.phone[0]
                        : errors.phone
                );
            } else if (errors?.confirm_password) {
                setError(
                    Array.isArray(errors.confirm_password)
                        ? errors.confirm_password[0]
                        : errors.confirm_password
                );
            } else if (errors?.password) {
                setError(
                    Array.isArray(errors.password)
                        ? errors.password[0]
                        : errors.password
                );
            } else {
                setError("Registration failed. Please try again.");
            }

        } finally {
            setSubmitting(false);
        }
    };

    // Password requirement indicator
    const Requirement = ({ valid, children }) => (
        <div className={`password-requirement ${valid ? "valid" : ""}`}>
            <i className={`bi ${valid ? "bi-check-square-fill" : "bi-square"}`}></i>
            <span>{children}</span>
        </div>
    );

    const strengthLabels = [
        "Very Weak",
        "Weak",
        "Fair",
        "Good",
        "Strong",
        "Very Strong"
    ];

    const strengthColors = [
        "#dc3545",
        "#dc3545",
        "#fd7e14",
        "#ffc107",
        "#198754",
        "#198754"
    ];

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
                            type="text"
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

                        <div className="password-input-wrapper">
                            <input
                                type={showPassword ? "text" : "password"}
                                id="password"
                                name="password"
                                placeholder="Create password"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="new-password"
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                            </button>
                        </div>

                        {formData.password && (
                            <div className="password-strength">

                                <div className="password-strength-header">
                                    <small>Password strength</small>
                                    <small style={{
                                        color: strengthColors[passwordStrength],
                                        fontWeight: "600"
                                    }}>
                                        {strengthLabels[passwordStrength]}
                                    </small>
                                </div>

                                <div className="password-strength-bars">
                                    {[1, 2, 3, 4, 5].map((bar) => (
                                        <div
                                            key={bar}
                                            className="password-strength-bar"
                                            style={{
                                                backgroundColor:
                                                    passwordStrength >= bar
                                                        ? strengthColors[passwordStrength]
                                                        : "#e0e0e0"
                                            }}
                                        />
                                    ))}
                                </div>

                            </div>
                        )}

                        <div className="password-requirements">
                            <small className="password-requirements-title">
                                Password must contain:
                            </small>

                            <Requirement valid={passwordChecks.length}>
                                At least 8 characters
                            </Requirement>

                            <Requirement valid={passwordChecks.uppercase}>
                                One uppercase letter (A-Z)
                            </Requirement>

                            <Requirement valid={passwordChecks.lowercase}>
                                One lowercase letter (a-z)
                            </Requirement>

                            <Requirement valid={passwordChecks.number}>
                                One number (0-9)
                            </Requirement>

                            <Requirement valid={passwordChecks.special}>
                                One special character (@, #, $, etc.)
                            </Requirement>
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirm_password">
                            Confirm Password
                        </label>

                        <div className="password-input-wrapper">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                id="confirm_password"
                                name="confirm_password"
                                placeholder="Confirm password"
                                value={formData.confirm_password}
                                onChange={handleChange}
                                autoComplete="new-password"
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                            >
                                <i className={`bi ${showConfirmPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                            </button>
                        </div>

                        {formData.confirm_password && (
                            <small className={
                                formData.password === formData.confirm_password
                                    ? "password-match"
                                    : "password-mismatch"
                            }>
                                {formData.password === formData.confirm_password
                                    ? "Passwords match"
                                    : "Passwords do not match"}
                            </small>
                        )}
                    </div>

                    <div className="form-actions">
                        <button
                            type="submit"
                            className="btn"
                            disabled={submitting}
                        >
                            {submitting ? "Creating Account..." : "Create Account"}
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
