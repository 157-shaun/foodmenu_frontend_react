
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../axiosConfig";

function FoodList() {

    const [foods, setFoods] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const foodsPerPage = 9;

    // Search state
    const [searchQuery, setSearchQuery] = useState("");

    // Selected filter states
    const [selectedCategory, setSelectedCategory] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [availability, setAvailability] = useState("");

    // Applied filter states
    const [appliedCategory, setAppliedCategory] = useState("");
    const [appliedMinPrice, setAppliedMinPrice] = useState("");
    const [appliedMaxPrice, setAppliedMaxPrice] = useState("");
    const [appliedAvailability, setAppliedAvailability] = useState("");

    // Get logged-in user details
    const user = JSON.parse(localStorage.getItem("user") || "null");

    // Check user type
    const isAdmin = user?.is_superuser === true;
    const isGuest = !user;

    // Fetch food items
    useEffect(() => {

        const fetchFoods = async () => {
            try {
                const response = await api.get("/api/foods/");
                setFoods(response.data);

            } catch (error) {
                console.error(error);
                setError("Failed to load food items.");

            } finally {
                setLoading(false);
            }
        };

        fetchFoods();

    }, []);

    // Fetch categories
    useEffect(() => {

        const fetchCategories = async () => {
            try {
                const response = await api.get("/api/categories/");
                setCategories(response.data);

            } catch (error) {
                console.error(error);
                console.log("Failed to load categories.");
            }
        };

        fetchCategories();

    }, []);

    // Apply selected filters
    const applyFilters = () => {

        setAppliedCategory(selectedCategory);
        setAppliedMinPrice(minPrice);
        setAppliedMaxPrice(maxPrice);
        setAppliedAvailability(availability);

        setCurrentPage(1);
    };

    // Filter food items
    const filteredFoods = foods.filter((food) => {

        const matchesSearch = food.name
            .toLowerCase()
            .startsWith(searchQuery.toLowerCase());

        const matchesCategory =
            appliedCategory === "" ||
            String(food.category) === appliedCategory;

        const matchesMinPrice =
            appliedMinPrice === "" ||
            Number(food.price) >= Number(appliedMinPrice);

        const matchesMaxPrice =
            appliedMaxPrice === "" ||
            Number(food.price) <= Number(appliedMaxPrice);

        const matchesAvailability =
            appliedAvailability === "" ||
            (appliedAvailability === "available" && food.is_available) ||
            (appliedAvailability === "unavailable" && !food.is_available);

        return (
            matchesSearch &&
            matchesCategory &&
            matchesMinPrice &&
            matchesMaxPrice &&
            matchesAvailability
        );
    });

    // Pagination calculations
    const totalPages = Math.ceil(filteredFoods.length / foodsPerPage);

    const indexOfLastFood = currentPage * foodsPerPage;
    const indexOfFirstFood = indexOfLastFood - foodsPerPage;

    const currentFoods = filteredFoods.slice(
        indexOfFirstFood,
        indexOfLastFood
    );

    // Change page
    const changePage = (pageNumber) => {

        setCurrentPage(pageNumber);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // Category radio button toggle
    const toggleCategory = (categoryId) => {

        setSelectedCategory((current) =>
            current === String(categoryId)
                ? ""
                : String(categoryId)
        );
    };

    // Select All Categories
    const selectAllCategories = () => {

        setSelectedCategory("");
        setAvailability("");
    };

    // Availability radio button toggle
    const toggleAvailability = (value) => {

        setAvailability((current) =>
            current === value ? "" : value
        );
    };

    // Clear all filters and search
    const clearFilters = () => {

        setSearchQuery("");

        setSelectedCategory("");
        setMinPrice("");
        setMaxPrice("");
        setAvailability("");

        setAppliedCategory("");
        setAppliedMinPrice("");
        setAppliedMaxPrice("");
        setAppliedAvailability("");

        setCurrentPage(1);
    };

    // Delete food using Django API
    const deleteFood = async (foodId) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this food?"
        );

        if (!confirmDelete) {
            return;
        }

        try {
            await api.delete(`/api/foods/${foodId}/`);

            setFoods((previousFoods) =>
                previousFoods.filter(
                    (food) => String(food.id) !== String(foodId)
                )
            );

            alert("Food deleted successfully!");

        } catch (error) {
            console.error("Error deleting food:", error);

            alert(
                error.response?.data?.detail ||
                "Failed to delete food. Please try again."
            );
        }
    };

    // Get image URL
    const getImageUrl = (image) => {

        if (!image) return null;

        return image.startsWith("http")
            ? image
            : `http://127.0.0.1:8000${image}`;
    };

    // Get category name using category ID
    const getCategoryName = (categoryId) => {

        const category = categories.find(
            (item) => String(item.id) === String(categoryId)
        );

        return category ? category.category : "Loading...";
    };

    // Loading message
    if (loading) {
        return (
            <p className="text-center mt-5">
                Loading foods...
            </p>
        );
    }

    // Error message
    if (error) {
        return (
            <p className="text-center text-danger mt-5">
                {error}
            </p>
        );
    }

    return (

        <div className="container-fluid px-lg-5 py-5">

            <div className="row g-4">

                {/* Filter Sidebar */}
                <div className="col-lg-3">

                    <div className="filter-sidebar shadow-sm">

                        <h4 className="mb-4">Filter By</h4>

                        {/* Category Filter */}
                        <h5>Category</h5>

                        {/* All Categories */}
                        <div className="form-check mb-2">

                            <input
                                className="form-check-input"
                                type="radio"
                                name="category"
                                id="categoryAll"
                                checked={
                                    selectedCategory === "" &&
                                    availability === "" &&
                                    minPrice === "" &&
                                    maxPrice === ""
                                }
                                onClick={selectAllCategories}
                                onChange={() => { }}
                            />

                            <label
                                className="form-check-label"
                                htmlFor="categoryAll"
                            >
                                All
                            </label>

                        </div>

                        {categories.map((category) => (

                            <div
                                className="form-check mb-2"
                                key={category.id}
                            >

                                <input
                                    className="form-check-input"
                                    type="radio"
                                    name="category"
                                    id={`category${category.id}`}
                                    checked={
                                        selectedCategory === String(category.id)
                                    }
                                    onClick={() =>
                                        toggleCategory(category.id)
                                    }
                                    onChange={() => { }}
                                />

                                <label
                                    className="form-check-label"
                                    htmlFor={`category${category.id}`}
                                >
                                    {category.category}
                                </label>

                            </div>

                        ))}

                        <hr />

                        {/* Price Filter */}
                        <h5>Price</h5>

                        <label className="form-label">
                            Minimum Price (₹)
                        </label>

                        <input
                            type="number"
                            className="form-control mb-3"
                            placeholder="Minimum price"
                            min="0"
                            step="0.01"
                            value={minPrice}
                            onChange={(e) =>
                                setMinPrice(e.target.value)
                            }
                        />

                        <label className="form-label">
                            Maximum Price (₹)
                        </label>

                        <input
                            type="number"
                            className="form-control mb-3"
                            placeholder="Maximum price"
                            min="0"
                            step="0.01"
                            value={maxPrice}
                            onChange={(e) =>
                                setMaxPrice(e.target.value)
                            }
                        />

                        <hr />

                        {/* Availability Filter */}
                        <h5>Availability</h5>

                        <div className="form-check mb-2">

                            <input
                                className="form-check-input"
                                type="radio"
                                name="availability"
                                id="available"
                                checked={availability === "available"}
                                onClick={() =>
                                    toggleAvailability("available")
                                }
                                onChange={() => { }}
                            />

                            <label
                                className="form-check-label"
                                htmlFor="available"
                            >
                                Available
                            </label>

                        </div>

                        <div className="form-check mb-3">

                            <input
                                className="form-check-input"
                                type="radio"
                                name="availability"
                                id="unavailable"
                                checked={availability === "unavailable"}
                                onClick={() =>
                                    toggleAvailability("unavailable")
                                }
                                onChange={() => { }}
                            />

                            <label
                                className="form-check-label"
                                htmlFor="unavailable"
                            >
                                Not Available
                            </label>

                        </div>

                        {/* Filter Buttons */}
                        <button
                            type="button"
                            className="btn btn-primary w-100 mb-2"
                            onClick={applyFilters}
                        >
                            Apply Filters
                        </button>

                        <button
                            type="button"
                            className="btn btn-outline-secondary w-100"
                            onClick={clearFilters}
                        >
                            Clear Filters
                        </button>

                    </div>

                </div>

                {/* Food Menu */}
                <div className="col-lg-9">

                    <h2 className="fw-bold mb-4">
                        Our Food Menu
                    </h2>

                    {/* Food Search Bar */}
                    <form
                        className="food-search mb-4"
                        onSubmit={(e) => e.preventDefault()}
                    >

                        <div className="search-input-wrapper">

                            <i className="bi bi-search"></i>

                            <input
                                type="search"
                                placeholder="Search your favourite food..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />

                        </div>

                        <button
                            type="submit"
                            className="search-button"
                        >
                            Search
                        </button>

                    </form>

                    {/* Food Cards */}
                    <div className="row g-4">

                        {currentFoods.length > 0 ? (

                            currentFoods.map((food) => (

                                <div
                                    className="col-lg-4 col-md-6 col-sm-12"
                                    key={food.id}
                                >

                                    <div className="card h-100 shadow-sm border-0">

                                        {/* Food Image */}
                                        <Link
                                            to={`/food-detail/${food.id}`}
                                            className="text-decoration-none"
                                        >

                                            {food.image ? (

                                                <img
                                                    src={getImageUrl(food.image)}
                                                    className="card-img-top food-card-image"
                                                    alt={food.name}
                                                />

                                            ) : (

                                                <div className="no-image">
                                                    No Image Available
                                                </div>

                                            )}

                                        </Link>

                                        {/* Food Details */}
                                        <div className="card-body d-flex flex-column">

                                            <h5 className="card-title fw-bold">

                                                <Link
                                                    to={`/food-detail/${food.id}`}
                                                    className="text-decoration-none text-dark"
                                                >
                                                    {food.name}
                                                </Link>

                                            </h5>

                                            <p className="text-muted mb-2">
                                                {getCategoryName(food.category)}
                                            </p>

                                            <h5 className="food-price mb-3">
                                                ₹{food.price}
                                            </h5>

                                            {/* Availability */}
                                            <div>

                                                {food.is_available ? (

                                                    <span className="badge bg-success">
                                                        Available
                                                    </span>

                                                ) : (

                                                    <span className="badge bg-danger">
                                                        Not Available
                                                    </span>

                                                )}

                                            </div>

                                            {/* Guest Reviews Button */}
                                            {isGuest && (
                                                <Link
                                                    to={`/food-reviews/${food.id}`}
                                                    className="btn btn-outline-primary btn-sm mt-3"
                                                >
                                                    Reviews
                                                </Link>
                                            )}

                                            {/* Admin Actions */}
                                            {isAdmin && (

                                                <div className="d-flex gap-2 mt-auto pt-3">

                                                    <Link
                                                        to={`/update-food/${food.id}`}
                                                        className="btn btn-primary btn-sm"
                                                    >
                                                        Update
                                                    </Link>

                                                    <button
                                                        type="button"
                                                        className="btn btn-danger btn-sm"
                                                        onClick={() =>
                                                            deleteFood(food.id)
                                                        }
                                                    >
                                                        Delete
                                                    </button>

                                                </div>

                                            )}

                                        </div>

                                    </div>

                                </div>

                            ))

                        ) : (

                            <div className="col-12">

                                <div className="alert alert-info text-center">
                                    No food items match your search or filters.
                                </div>

                            </div>

                        )}

                    </div>

                    {/* Pagination */}
                    {totalPages >= 1 && (

                        <div className="d-flex justify-content-center align-items-center flex-wrap gap-2 mt-5">

                            {/* Previous Button */}
                            {currentPage > 1 && (

                                <button
                                    type="button"
                                    className="btn btn-dark rounded-pill"
                                    onClick={() =>
                                        changePage(currentPage - 1)
                                    }
                                >
                                    Previous
                                </button>

                            )}

                            {/* Page Numbers */}
                            {Array.from(
                                { length: totalPages },
                                (_, index) => index + 1
                            ).map((pageNumber) => (

                                <button
                                    type="button"
                                    key={pageNumber}
                                    className={`btn rounded-circle ${
                                        currentPage === pageNumber
                                            ? "btn-primary"
                                            : "btn-dark"
                                    }`}
                                    onClick={() =>
                                        changePage(pageNumber)
                                    }
                                >
                                    {pageNumber}
                                </button>

                            ))}

                            {/* Next Button */}
                            {currentPage < totalPages && (

                                <button
                                    type="button"
                                    className="btn btn-dark rounded-pill"
                                    onClick={() =>
                                        changePage(currentPage + 1)
                                    }
                                >
                                    Next
                                </button>

                            )}

                        </div>

                    )}

                </div>

            </div>

        </div>

    );
}

export default FoodList;
