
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
                <Route path="/order-history"element={<OrderHistory />}/>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
