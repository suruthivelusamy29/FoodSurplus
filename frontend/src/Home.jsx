
import React from "react";
import { useNavigate } from "react-router-dom";

function Home() {
    const navigate = useNavigate();

    const user = JSON.parse(
        localStorage.getItem("loggedInUser")
    );

    const logout = () => {
        localStorage.removeItem("loggedInUser");
        navigate("/");
    };

    if (!user) {
        navigate("/");
        return null;
    }

    return (
        <div className="auth-container">
            <div className="auth-form">
                <h1>Welcome to FoodSurplus!</h1>
                <h2>Hello, {user.name}</h2>
                <p>Role: {user.role}</p>
                <p>Let's reduce food waste and help people in need.</p>
                <button onClick={logout}>Logout</button>
            </div>
        </div>
    );
}

export default Home;
