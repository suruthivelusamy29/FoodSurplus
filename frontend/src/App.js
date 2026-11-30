
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";
import Login from "./Login";
import Signup from "./Signup";
import Home from "./Home";
import ProviderDashboard from "./ProviderDashboard";
import NGODashboard from "./NGODashboard";
import DeliveryDashboard from "./DeliveryDashboard";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/home" element={<Home />} />
                <Route
    path="/provider-dashboard"
    element={<ProviderDashboard />}
                 
/>
<Route
    path="/ngo-dashboard"
    element={<NGODashboard />}
/>
<Route
    path="/delivery-dashboard"
    element={<DeliveryDashboard />}
/>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
