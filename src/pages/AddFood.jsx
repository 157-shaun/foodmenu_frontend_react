
import { useEffect, useState, useRef } from "react";
import axios from "axios";

function AddFood() {
    const [categories, setCategories] = useState([]);
    const [food, setFood] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        category: "",
        price: "",
        image: null,
        is_available: "True"
    });

    const [imagePreview, setImagePreview] = useState("");

    // Reference for image input
    const imageInputRef = useRef(null);

    // Fetch categories
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await axios.get(
                    "http://127.0.0.1:8000/api/categories/"
                );
                setCategories(response.data);
            } catch (error) {
                console.log("Error fetching categories:", error);
            }
        };

        fetchCategories();
    }, []);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value, files } = e.target;

        if (name === "image") {
            const selectedImage = files[0];

            setFormData({
                ...formData,
                image: selectedImage
            });

            if (selectedImage) {
                setImagePreview(URL.createObjectURL(selectedImage));
            }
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

        const data = new FormData();

        data.append("name", formData.name);
        data.append("category", formData.category);
        data.append("price", Number(formData.price).toFixed(2));
        data.append("is_available", formData.is_available);

        if (formData.image) {
            data.append("image", formData.image);
        }

        try {
            // Get admin access token
            const token = localStorage.getItem("access_token");

            await axios.post(
                "http://127.0.0.1:8000/api/foods/",
                data,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert("Food added successfully!");

            // Clear form data
            setFormData({
                name: "",
                category: "",
                price: "",
                image: null,
                is_available: "True"
            });

            // Clear image preview
            setImagePreview("");

            // Clear actual image file input
            imageInputRef.current.value = "";

        } catch (error) {
            console.error("Error adding food:", error);

            alert(
                error.response?.data?.detail ||
                "Failed to add food. Please try again."
            );
        }
    };

    const isUpdate = Boolean(food);

    return (
        <main className="container page-section">

            <div className="form-card">

                <h1>{isUpdate ? "Update Food" : "Add New Food"}</h1>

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
                            name="category"
                            id="category"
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

                        <input
                            type="file"
                            id="image"
                            name="image"
                            accept="image/*"
                            onChange={handleChange}
                            ref={imageInputRef}
                        />

                        {imagePreview && (
                            <>
                                <p className="current-image-label">
                                    Current Image
                                </p>

                                <img
                                    src={imagePreview}
                                    width="120"
                                    alt="Food preview"
                                    className="current-food-image"
                                />
                            </>
                        )}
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
                                    checked={formData.is_available === "True"}
                                    onChange={handleChange}
                                    required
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
                                    checked={formData.is_available === "False"}
                                    onChange={handleChange}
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
                            {isUpdate ? "Update Food" : "Add Food"}
                        </button>
                    </div>

                </form>
            </div>
        </main>
    );
}

export default AddFood;
