
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        const user = {
            email: email,
            password: password
        };

        try {
            const response = await fetch(
                "http://localhost:8080/api/users/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(user)
                }
            );

            const data = await response.json();

            if (response.ok) {
                // Store login details, but never store the password
                localStorage.setItem("loggedInUser", JSON.stringify(data));

                alert("Login successful!");
                if (data.role === "FOOD_PROVIDER") {
    navigate("/provider-dashboard");
} else if (data.role === "NGO") {
    navigate("/ngo-dashboard");
} else {
    alert("Invalid user role");
}
            } else {
                alert(data.message || "Invalid email or password");
            }
    if (data.role === "FOOD_PROVIDER") {
    navigate("/provider-dashboard");
} else if (data.role === "NGO") {
    navigate("/ngo-dashboard");
} else if (data.role === "DELIVERY_PARTNER") {
    navigate("/delivery-dashboard");
} else {
    alert("Invalid user role");
}

        } catch (error) {
            alert("Backend connection failed!");
            console.error(error);
        }
    };

    return (
        <div className="auth-container">
            <form className="auth-form" onSubmit={handleSubmit}>
                <h1>FoodSurplus</h1>
                <h2>Login</h2>

                <input
                    type="email"
                    placeholder="Enter Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Enter Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <button type="submit">Login</button>

                <p>
                    Don't have an account? <Link to="/signup">Sign Up</Link>
                </p>
            </form>
        </div>
    );
}

export default Login;
