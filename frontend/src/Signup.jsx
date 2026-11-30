
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Signup() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("FOOD_PROVIDER");

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        const user = {
            name: name,
            email: email,
            password: password,
            role: role
        };

        try {
            const response = await fetch(
                "http://localhost:8080/api/users/signup",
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
                alert("Registration successful!");
                navigate("/");
            } else {
                alert(data.message || "Registration failed");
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
                <h2>Create Account</h2>

                <input
                    type="text"
                    placeholder="Enter Name / Organization Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />

                <input
                    type="email"
                    placeholder="Enter Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Create Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <select
    value={role}
    onChange={(e) => setRole(e.target.value)}
>
    <option value="FOOD_PROVIDER">Food Provider</option>
    <option value="NGO">NGO</option>
    <option value="DELIVERY_PARTNER">Delivery Partner</option>
</select>

                <button type="submit">Sign Up</button>

                <p>
                    Already have an account? <Link to="/">Login</Link>
                </p>
            </form>
        </div>
    );
}

export default Signup;
