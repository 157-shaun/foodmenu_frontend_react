
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../axiosConfig";

function MyProfile() {

    const navigate = useNavigate();

    const [profile, setProfile] = useState({
        username: "",
        email: "",
        phone: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");

    // Fetch profile details
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get(
                    "/accounts/api/profile/"
                );

                setProfile(response.data);

            } catch (error) {
                console.error("Profile error:", error);
                setError("Unable to load profile details.");

            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === "phone") {
            setProfile({
                ...profile,
                phone: value.replace(/\D/g, "").slice(0, 10)
            });
            return;
        }

        setProfile({
            ...profile,
            [name]: value
        });
    };

    // Update profile
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!/^[0-9]{10}$/.test(profile.phone)) {
            setError("Phone number must contain exactly 10 digits.");
            return;
        }

        try {
            setSaving(true);

            const response = await api.put(
                "/accounts/api/profile/",
                {
                    email: profile.email,
                    phone: profile.phone
                }
            );

            setProfile({
                username: response.data.username,
                email: response.data.email,
                phone: response.data.phone
            });

            // Update stored user details
            const storedUser = JSON.parse(
                localStorage.getItem("user") || "null"
            );

            if (storedUser) {
                storedUser.email = response.data.email;
                storedUser.phone = response.data.phone;

                localStorage.setItem(
                    "user",
                    JSON.stringify(storedUser)
                );
            }

            alert("Profile updated successfully!");

        } catch (error) {
            console.error("Update profile error:", error);

            const errors = error.response?.data;

            if (errors?.email) {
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
            } else {
                setError("Unable to update profile. Please try again.");
            }

        } finally {
            setSaving(false);
        }
    };

    // Delete account
    const handleDeleteAccount = async () => {

        const confirmDelete = window.confirm(
            "Are you sure you want to permanently delete your account? This action cannot be undone."
        );

        if (!confirmDelete) return;

        try {
            setDeleting(true);
            setError("");

            await api.delete("/accounts/api/delete-account/");

            // Clear login details
            localStorage.removeItem("access_token");
            localStorage.removeItem("refresh_token");
            localStorage.removeItem("user");

            // Notify Navbar
            window.dispatchEvent(new Event("authChange"));

            // Redirect to Home page
            navigate("/", { replace: true });

        } catch (error) {
            console.error("Delete account error:", error);

            setError(
                "Unable to delete account. Please try again."
            );

        } finally {
            setDeleting(false);
        }
    };

    if (loading) {
        return (
            <div className="container py-5">
                Loading profile...
            </div>
        );
    }

    return (
        <div className="container py-5">

            <div className="form-card">

                <h2>My Profile</h2>

                <p>View and update your account details.</p>

                {error && (
                    <p className="error-message">
                        {error}
                    </p>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="form-group">
                        <label>Username</label>

                        <input
                            type="text"
                            className="form-control"
                            value={profile.username}
                            disabled
                        />

                        <small className="text-muted">
                            Username cannot be changed.
                        </small>
                    </div>

                    <div className="form-group">
                        <label>Email Address</label>

                        <input
                            type="email"
                            name="email"
                            className="form-control"
                            placeholder="Enter email address"
                            value={profile.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Phone Number</label>

                        <input
                            type="tel"
                            name="phone"
                            className="form-control"
                            placeholder="Enter 10-digit phone number"
                            value={profile.phone}
                            onChange={handleChange}
                            inputMode="numeric"
                            maxLength={10}
                            pattern="[0-9]{10}"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary w-100 mt-3"
                        disabled={saving || deleting}
                    >
                        {saving
                            ? "Updating..."
                            : "Update Profile"}
                    </button>

                </form>

                <hr className="my-4" />

                <h5 className="text-danger">
                    Delete Account
                </h5>

                <p className="text-muted">
                    Permanently delete your account and associated data.
                    This action cannot be undone.
                </p>

                <button
                    type="button"
                    className="btn btn-danger w-100"
                    onClick={handleDeleteAccount}
                    disabled={saving || deleting}
                >
                    {deleting
                        ? "Deleting Account..."
                        : "Delete Account"}
                </button>

            </div>
        </div>
    );
}

export default MyProfile;
