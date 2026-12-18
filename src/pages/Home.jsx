
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../axiosConfig";

function Home() {
    const [foods, setFoods] = useState([]);

    // FETCH AVAILABLE FOODS
    useEffect(() => {
        const fetchFoods = async () => {
            try {
                const response = await api.get("/api/foods/");

                const data = Array.isArray(response.data)
                    ? response.data
                    : response.data.results || [];

                setFoods(data.filter(food => food.is_available));
            } catch (error) {
                console.error("Error fetching foods:", error);
            }
        };

        fetchFoods();
    }, []);

    const popularFoods = foods.slice(0, 10);

    // FOOD IMAGE URL
    const getImageUrl = (image) => {
        if (!image) return null;

        return image.startsWith("http")
            ? image
            : `http://127.0.0.1:8000${image}`;
    };

    return (
        <div className="home-page">

            {/* =================================
                HERO SECTION
            ================================= */}

            <section className="hero">
                <div className="container hero-content">

                    <span className="hero-label">
                        WELCOME TO FOODMENU
                    </span>

                    <h1>
                        Discover Your Next&nbsp;
                        <span>Favourite Food</span>
                    </h1>

                    <p>
                        Explore delicious dishes, discover new flavours
                        and enjoy your favourite meals.
                    </p>

                </div>
            </section>


            {/* =================================
                POPULAR FOOD SECTION
            ================================= */}

            <section className="popular-section">
                <div className="container">

                    <div className="home-section-heading">

                        <span>OUR MENU</span>

                        <h2>Popular Dishes</h2>

                        <p>
                            Explore some of the delicious dishes
                            available at FoodMenu.
                        </p>

                    </div>

                    {popularFoods.length > 0 ? (

                        <div className="food-marquee">

                            <div className="food-marquee-track">

                                {[...popularFoods, ...popularFoods].map(
                                    (food, index) => (

                                        <div
                                            className="home-food-card"
                                            key={`${food.id}-${index}`}
                                        >

                                            {food.image ? (

                                                <img
                                                    src={getImageUrl(food.image)}
                                                    alt={food.name}
                                                />

                                            ) : (

                                                <div className="food-image-placeholder">
                                                    <i className="bi bi-egg-fried"></i>
                                                </div>

                                            )}

                                            <div className="home-food-info">
                                                <h3>{food.name}</h3>
                                            </div>

                                        </div>

                                    )
                                )}

                            </div>

                        </div>

                    ) : (

                        <p className="no-food-message">
                            No popular dishes available right now.
                        </p>

                    )}

                    <div className="popular-button">

                        <Link
                            to="/food-list"
                            className="home-outline-btn"
                        >
                            View Full Menu
                        </Link>

                    </div>

                </div>
            </section>


            {/* =================================
                ABOUT SECTION
            ================================= */}

            <section className="about-section">

                <div className="container about-content">

                    <div className="about-image">

                        <img
                            src="https://images.unsplash.com/photo-1547592180-85f173990554?w=900"
                            alt="Delicious food"
                        />

                    </div>

                    <div className="about-text">

                        <span>ABOUT FOODMENU</span>

                        <h2>Good Food Brings People Together</h2>

                        <p>
                            FoodMenu makes it easy to explore delicious
                            dishes and discover meals you will love.
                            Browse our menu and find your next favourite
                            food.
                        </p>

                    </div>

                </div>

            </section>


            {/* =================================
                WHY CHOOSE US
            ================================= */}

            <section className="why-section">

                <div className="container">

                    <div className="home-section-heading">

                        <span>WHY FOODMENU</span>

                        <h2>Why Choose Us?</h2>

                        <p>
                            A simple and convenient way to explore food.
                        </p>

                    </div>

                    <div className="why-grid">

                        <div className="why-card">

                            <i className="bi bi-egg-fried"></i>

                            <h3>Delicious Food</h3>

                            <p>
                                Explore a variety of delicious dishes
                                from our menu.
                            </p>

                        </div>

                        <div className="why-card">

                            <i className="bi bi-grid"></i>

                            <h3>Variety of Choices</h3>

                            <p>
                                Discover different food categories
                                and find your favourites.
                            </p>

                        </div>

                        <div className="why-card">

                            <i className="bi bi-phone"></i>

                            <h3>Easy Experience</h3>

                            <p>
                                Browse our food menu easily from
                                your device.
                            </p>

                        </div>

                    </div>

                </div>

            </section>


            {/* =================================
                CONTACT AND SUPPORT SECTION
            ================================= */}

            <section className="home-contact-section">

                <div className="container">

                    <span className="contact-label">
                        CONTACT US
                    </span>

                    <h2>We're Here to Help!</h2>

                    <p className="contact-description">
                        Have questions about your orders, food menu,
                        or delivery? Get in touch with our support team.
                        We're happy to help!
                    </p>

                    <div className="contact-info-grid">

                        {/* PHONE SUPPORT */}

                        <div className="contact-info-card">

                            <i className="bi bi-telephone-fill"></i>

                            <h3>Order Support</h3>

                            <p className="contact-detail">
                                +91 9123456789
                            </p>

                        </div>


                        {/* EMAIL SUPPORT */}

                        <div className="contact-info-card">

                            <i className="bi bi-envelope-fill"></i>

                            <h3>Support Email</h3>

                            <p className="contact-detail">
                                foodmenu@gmail.com
                            </p>

                        </div>


                        {/* KITCHEN AND DELIVERY HOURS */}

                        <div className="contact-info-card">

                            <i className="bi bi-clock-fill"></i>

                            <h3>Kitchen / Delivery Hours</h3>

                            <p className="contact-detail">
                                Monday - Saturday
                            </p>

                            <p className="contact-detail">
                                9:00 AM - 8:00 PM
                            </p>

                        </div>


                        {/* LOCATION AND DELIVERY ZONE */}

                        <div className="contact-info-card">

                            <i className="bi bi-geo-alt-fill"></i>

                            <h3>Location / Delivery Zone</h3>

                            <p className="contact-detail">
                                Kottayam, Kerala, India
                            </p>

                        </div>

                    </div>


                    {/* SOCIAL MEDIA */}

                    <div className="contact-social-section">

                        <h3>Connect With Us</h3>

                        <p className="contact-social-description">
                            Follow FoodMenu on social media
                            for updates and more!
                        </p>

                        <div className="contact-social-icons">

                            <span
                                className="social-icon instagram-icon"
                                aria-label="Instagram"
                                title="Instagram"
                            >
                                <i className="bi bi-instagram"></i>
                            </span>

                            <span
                                className="social-icon facebook-icon"
                                aria-label="Facebook"
                                title="Facebook"
                            >
                                <i className="bi bi-facebook"></i>
                            </span>

                            <span
                                className="social-icon whatsapp-icon"
                                aria-label="WhatsApp"
                                title="WhatsApp"
                            >
                                <i className="bi bi-whatsapp"></i>
                            </span>

                        </div>

                    </div>

                </div>

            </section>


            {/* =================================
                FOOTER SECTION
            ================================= */}

            <footer className="home-footer">

                <div className="container home-footer-content">


                    {/* FOOTER BRAND */}

                    <div className="home-footer-brand">

                        <h2>
                            Food<span>Menu</span>
                        </h2>

                        <p>
                            Discover delicious dishes and enjoy
                            exploring your favourite food.
                        </p>

                    </div>


                    {/* QUICK LINKS */}

                    <div className="home-footer-links">

                        <h3>Quick Links</h3>

                        <Link to="/">
                            Home
                        </Link>

                        <Link to="/food-list">
                            Explore Food
                        </Link>

                        <Link to="/register">
                            Register
                        </Link>

                        <Link to="/login">
                            Login
                        </Link>

                    </div>


                    {/* FOOTER CONTACT */}

                    <div className="home-footer-contact">

                        <h3>Contact</h3>

                        <p>
                            <i className="bi bi-envelope-fill"></i>
                            foodmenu@gmail.com
                        </p>

                        <p>
                            <i className="bi bi-telephone-fill"></i>
                            +91 9123456789
                        </p>

                        <p>
                            <i className="bi bi-geo-alt-fill"></i>
                            Kottayam, Kerala, India
                        </p>

                    </div>

                </div>


                {/* COPYRIGHT */}

                <div className="home-footer-bottom">

                    <p>
                        © {new Date().getFullYear()} FoodMenu.
                        All rights reserved.
                    </p>

                </div>

            </footer>

        </div>
    );
}

export default Home;
