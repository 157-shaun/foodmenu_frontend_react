
import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

function UpdateFood() {
    const { foodId } = useParams();
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [formData, setFormData] = useState({
        name: "",
        category: "",
        price: "",
        image: null,
        is_available: true
    });

    const [imagePreview, setImagePreview] = useState("");

    // Fetch categories and existing food details
    useEffect(() => {
        const fetchData = async () => {
            try {
                const categoryResponse = await axios.get(
                    "http://127.0.0.1:8000/api/categories/"
                );

                setCategories(categoryResponse.data);

                const foodResponse = await axios.get(
                    `http://127.0.0.1:8000/api/foods/${foodId}/`
                );

                const food = foodResponse.data;

                setFormData({
                    name: food.name,
                    category: String(food.category),
                    price: food.price,
                    image: null,
                    is_available: food.is_available
                });

                if (food.image) {
                    setImagePreview(
                        food.image.startsWith("http")
                            ? food.image
                            : `http://127.0.0.1:8000${food.image}`
                    );
                }

            } catch (error) {
                console.log("Error fetching food details:", error);
            }
        };

        fetchData();
    }, [foodId]);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value, files, checked, type } = e.target;

        if (name === "image") {
            const selectedImage = files[0];

            setFormData({
                ...formData,
                image: selectedImage
            });

            if (selectedImage) {
                setImagePreview(URL.createObjectURL(selectedImage));
            }

        } else if (type === "checkbox") {
            setFormData({
                ...formData,
                [name]: checked
            });

        } else {
            setFormData({
                ...formData,
                [name]: value
            });
        }
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const data = new FormData();

            data.append("name", formData.name);
            data.append("category", formData.category);
            data.append("price", formData.price);
            data.append("is_available", formData.is_available);

            // Add image only if a new image is selected
            if (formData.image) {
                data.append("image", formData.image);
            }

            // Get admin access token
            const token = localStorage.getItem("access_token");

            await axios.put(
                `http://127.0.0.1:8000/api/foods/${foodId}/`,
                data,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert("Food updated successfully!");

            navigate("/food-list");

        } catch (error) {
            console.log("Error updating food:", error);

            alert(
                error.response?.data?.detail ||
                error.response?.data?.message ||
                "Failed to update food. Please try again."
            );
        }
    };

    return (
        <main className="container page-section">

            <div className="form-card">

                <h1>Update Food</h1>

                <p>Manage your delicious food items.</p>

                <form onSubmit={handleSubmit}>

                    {/* Food Name */}
                    <div className="form-group">

                        <label htmlFor="name">Food Name</label>

                        <input
                            type="text"
                            id="name"
                            name="name"
                            placeholder="Enter food name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />

                    </div>

                    {/* Category */}
                    <div className="form-group">

                        <label htmlFor="category">Category</label>

                        <select
                            id="category"
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            required
                        >

                            <option value="">Select Category</option>

                            {categories.map((category) => (
                                <option
                                    key={category.id}
                                    value={category.id}
                                >
                                    {category.category}
                                </option>
                            ))}

                        </select>

                    </div>

                    {/* Price */}
                    <div className="form-group">

                        <label htmlFor="price">Price (₹)</label>

                        <input
                            type="number"
                            id="price"
                            name="price"
                            step="0.01"
                            min="0"
                            placeholder="Enter food price"
                            value={formData.price}
                            onChange={handleChange}
                            required
                        />

                    </div>

                    {/* Food Image */}
                    <div className="form-group">

                        <label htmlFor="image">Food Image</label>

                        {imagePreview && (
                            <>
                                <p className="current-image-label">
                                    Current Image
                                </p>

                                <img
                                    src={imagePreview}
                                    width="120"
                                    alt={formData.name}
                                    className="current-food-image"
                                />
                            </>
                        )}

                        <input
                            type="file"
                            id="image"
                            name="image"
                            accept="image/*"
                            onChange={handleChange}
                        />

                    </div>

                    {/* Food Availability */}
                    <div className="form-group availability-group">

                        <label className="availability-label">
                            Food Availability
                        </label>

                        <div className="availability-options">

                            <label className="availability-option">

                                <input
                                    type="radio"
                                    name="is_available"
                                    value="True"
                                    checked={formData.is_available === true}
                                    onChange={() =>
                                        setFormData({
                                            ...formData,
                                            is_available: true
                                        })
                                    }
                                />

                                <span className="available-text">
                                    Available
                                </span>

                            </label>

                            <label className="availability-option">

                                <input
                                    type="radio"
                                    name="is_available"
                                    value="False"
                                    checked={formData.is_available === false}
                                    onChange={() =>
                                        setFormData({
                                            ...formData,
                                            is_available: false
                                        })
                                    }
                                />

                                <span className="unavailable-text">
                                    Not Available
                                </span>

                            </label>

                        </div>

                    </div>

                    {/* Submit Button */}
                    <div className="form-actions">

                        <button type="submit" className="btn">
                            Update Food
                        </button>

                    </div>

                </form>

            </div>

        </main>
    );
}

export default UpdateFood;
