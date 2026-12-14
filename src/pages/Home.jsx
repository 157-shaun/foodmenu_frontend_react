
import { Link } from "react-router-dom";

function Home() {
    return (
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

                <div className="hero-actions">

                    <Link className="btn" to="/food-list">
                        Explore Food
                    </Link>

                </div>

            </div>

        </section>
    );
}

export default Home;