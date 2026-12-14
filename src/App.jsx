
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/navbar";
import Home from "./pages/Home";
import FoodList from "./pages/FoodList";
import Register from "./pages/Register";
import Login from "./pages/Login";
import AddFood from "./pages/AddFood";
import UpdateFood from "./pages/UpdateFood";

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
            </Routes>
        </BrowserRouter>
    );
}

export default App;
