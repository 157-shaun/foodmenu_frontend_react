
import React from "react";
import { Navigate } from "react-router-dom";

function AdminRoute({ children }) {

    const user = JSON.parse(
        localStorage.getItem("user") || "null"
    );

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (!user.is_superuser) {
        return <Navigate to="/food-list" replace />;
    }

    return children;
}

export default AdminRoute;
