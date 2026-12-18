
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/navbar";

import Home from "./pages/Home";
import FoodList from "./pages/FoodList";
import Register from "./pages/Register";
import Login from "./pages/Login";
import AddFood from "./pages/AddFood";
import UpdateFood from "./pages/UpdateFood";
import FoodDetail from "./pages/FoodDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Payment from "./pages/payment";
import OrderHistory from "./pages/OrderHistory";
import Reviews from "./pages/Reviews";
import FoodReviews from "./pages/FoodReviews";
import AdminReviews from "./pages/AdminViewReviews";

import AdminRoute from "./components/AdminRoute";
import AdminOrderRequests from "./pages/AdminOrderRequests";
import MyProfile from "./pages/MyProfile";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminUsers from "./pages/AdminUsers";


function App() {
    return (
        <BrowserRouter>
            <Navbar />

            <Routes>

                <Route path="/" element={<Home />} />
                <Route path="/food-list" element={<FoodList />} />

                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<Login />} />

                <Route path="/add-food" element={<AddFood />} />
                <Route path="/update-food/:foodId" element={<UpdateFood />} />

                <Route path="/food-detail/:foodId" element={<FoodDetail />} />

                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/payment" element={<Payment />} />

                <Route path="/order-history" element={<OrderHistory />} />

                <Route path="/reviews" element={<Reviews />} />
                <Route path="/food-reviews/:foodId" element={<FoodReviews />} />

                {/* Admin Reviews */}
                <Route
                    path="/admin-reviews"
                    element={
                        <AdminRoute>
                            <AdminReviews />
                        </AdminRoute>
                    }
                />

                {/* Admin Order Requests */}
                <Route
                    path="/admin-requests"
                    element={
                        <AdminRoute>
                            <AdminOrderRequests />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/my-profile"
                    element={
                        <ProtectedRoute>
                            <MyProfile />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/admin-users"
                    element={
                        <AdminRoute>
                            <AdminUsers />
                        </AdminRoute>
                    }
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
