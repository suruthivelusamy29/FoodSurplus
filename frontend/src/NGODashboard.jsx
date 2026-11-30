
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./NGODashboard.css";

function NGODashboard() {
    const navigate = useNavigate();

    const user = JSON.parse(
        localStorage.getItem("loggedInUser") || "null"
    );

    const [ngo, setNgo] = useState(null);
    const [donations, setDonations] = useState([]);
    const [requests, setRequests] = useState([]);
    const [deliveries, setDeliveries] = useState([]);
    const [loading, setLoading] = useState(true);

    const [profile, setProfile] = useState({
        organizationName: user?.name || "",
        contactPerson: user?.name || "",
        email: user?.email || "",
        phone: "",
        address: "",
        preferredCategory: "VEG",
        requiredQuantity: "",
        unit: "KG",
        latitude: "",
        longitude: ""
    });

    const [quantities, setQuantities] = useState({});

    useEffect(() => {
        if (user && user.role === "NGO") {
            loadNGOProfile();
        } else {
            setLoading(false);
        }
    }, []);

    const loadNGOProfile = async () => {
        try {
            const response = await fetch(
                "http://localhost:8080/api/ngos"
            );

            if (!response.ok) {
                throw new Error("Unable to load NGO profiles");
            }

            const data = await response.json();

            const existingNGO = data.find(
                item =>
                    item.email?.toLowerCase() ===
                    user.email?.toLowerCase()
            );

            if (existingNGO) {
                setNgo(existingNGO);
                await loadDashboardData(existingNGO.id);
            }
        } catch (error) {
            console.error("NGO profile error:", error);
            alert("Unable to connect to backend.");
        } finally {
            setLoading(false);
        }
    };

    const loadDashboardData = async (ngoId) => {
        try {
            const [
                donationResponse,
                requestResponse,
                deliveryResponse
            ] = await Promise.all([
                fetch("http://localhost:8080/api/donations/available"),
                fetch(`http://localhost:8080/api/requests/ngo/${ngoId}`),
                fetch(`http://localhost:8080/api/deliveries/ngo/${ngoId}`)
            ]);

            if (donationResponse.ok) {
                setDonations(await donationResponse.json());
            }

            if (requestResponse.ok) {
                setRequests(await requestResponse.json());
            }

            if (deliveryResponse.ok) {
                setDeliveries(await deliveryResponse.json());
            }
        } catch (error) {
            console.error("Dashboard loading error:", error);
        }
    };

    const handleProfileChange = (e) => {
        setProfile({
            ...profile,
            [e.target.name]: e.target.value
        });
    };

    const registerProfile = async (e) => {
        e.preventDefault();

        if (
            !profile.organizationName.trim() ||
            !profile.contactPerson.trim() ||
            !profile.email.trim() ||
            !profile.phone.trim() ||
            !profile.address.trim() ||
            !profile.requiredQuantity ||
            Number(profile.requiredQuantity) <= 0
        ) {
            alert("Please fill all required fields correctly.");
            return;
        }

        try {
            const response = await fetch(
                "http://localhost:8080/api/ngos",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        ...profile,
                        requiredQuantity: Number(
                            profile.requiredQuantity
                        ),
                        latitude: profile.latitude
                            ? Number(profile.latitude)
                            : null,
                        longitude: profile.longitude
                            ? Number(profile.longitude)
                            : null
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "NGO registration failed"
                );
            }

            alert("NGO profile registered successfully!");

            setNgo(data);
            await loadDashboardData(data.id);

        } catch (error) {
            alert(error.message);
        }
    };

    const sendFoodRequest = async (donationId) => {
        const quantity = Number(quantities[donationId]);

        if (!quantity || quantity <= 0) {
            alert("Enter a valid food quantity.");
            return;
        }

        try {
            const response = await fetch(
                "http://localhost:8080/api/requests",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        donationId: donationId,
                        ngoId: ngo.id,
                        quantity: quantity
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Food request failed"
                );
            }

            alert("Food request submitted successfully!");

            setQuantities({
                ...quantities,
                [donationId]: ""
            });

            await loadDashboardData(ngo.id);

        } catch (error) {
            alert(error.message);
        }
    };

    const confirmReceipt = async (deliveryId) => {
        if (!window.confirm("Have you received this food donation?")) {
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:8080/api/deliveries/${deliveryId}/confirm-receipt`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        ngoId: ngo.id
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Receipt confirmation failed"
                );
            }

            alert("Food receipt confirmed successfully!");

            await loadDashboardData(ngo.id);

        } catch (error) {
            alert(error.message);
        }
    };

    const logout = () => {
        localStorage.removeItem("loggedInUser");
        navigate("/");
    };

    if (!user || user.role !== "NGO") {
        return <h2>Access denied. Please login as an NGO.</h2>;
    }

    if (loading) {
        return <h2 className="loading-message">Loading NGO dashboard...</h2>;
    }

    return (
        <div className="dashboard">

            {!ngo ? (

                /* NGO REGISTRATION PAGE */

                <section className="ngo-register-layout">

                    {/* LEFT IMAGE PANEL */}

                    <div className="ngo-register-image">
                        <div className="ngo-image-overlay">
                            <h1>FoodSurplus</h1>

                            <div className="ngo-image-icon">🥗</div>

                            <h2>Share Food.</h2>
                            <h2>Spread Hope.</h2>

                            <p>
                                Join FoodSurplus and help us reduce
                                food waste while bringing nutritious
                                meals to people in need.
                            </p>

                            <div className="ngo-image-footer">
                                Together, we can make a difference.
                            </div>
                        </div>
                    </div>

                    {/* RIGHT REGISTRATION FORM */}

                    <div className="ngo-register-form">

                        <div className="ngo-form-heading">
                            <span className="form-tag">
                                JOIN OUR COMMUNITY
                            </span>

                            <h2>Register</h2>

                            <p>
                                Create your NGO profile to start
                                receiving food donations.
                            </p>
                        </div>

                        <form onSubmit={registerProfile}>

                            <label>Organization Name</label>
                            <input
                                name="organizationName"
                                placeholder="Enter organization name"
                                value={profile.organizationName}
                                onChange={handleProfileChange}
                                required
                            />

                            <label>Contact Person</label>
                            <input
                                name="contactPerson"
                                placeholder="Enter contact person name"
                                value={profile.contactPerson}
                                onChange={handleProfileChange}
                                required
                            />

                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={profile.email}
                                readOnly
                            />

                            <label>Phone Number</label>
                            <input
                                type="tel"
                                name="phone"
                                placeholder="Enter phone number"
                                value={profile.phone}
                                onChange={handleProfileChange}
                                required
                            />

                            <label>Organization Address</label>
                            <textarea
                                name="address"
                                placeholder="Enter full organization address"
                                value={profile.address}
                                onChange={handleProfileChange}
                                required
                            />

                            <label>Preferred Food Category</label>
                            <select
                                name="preferredCategory"
                                value={profile.preferredCategory}
                                onChange={handleProfileChange}
                            >
                                <option value="VEG">Vegetarian</option>
                                <option value="NON-VEG">Non-Vegetarian</option>
                                <option value="VEGAN">Vegan</option>
                                <option value="BAKERY">Bakery</option>
                                <option value="FRUITS">Fruits</option>
                                <option value="OTHER">Other</option>
                            </select>

                            <div className="quantity-row">

                                <div>
                                    <label>Required Quantity</label>
                                    <input
                                        type="number"
                                        name="requiredQuantity"
                                        min="0.01"
                                        step="0.01"
                                        placeholder="Enter quantity"
                                        value={profile.requiredQuantity}
                                        onChange={handleProfileChange}
                                        required
                                    />
                                </div>

                                <div>
                                    <label>Unit</label>
                                    <select
                                        name="unit"
                                        value={profile.unit}
                                        onChange={handleProfileChange}
                                    >
                                        <option value="KG">KG</option>
                                        <option value="PLATES">Plates</option>
                                        <option value="PACKETS">Packets</option>
                                        <option value="LITRES">Litres</option>
                                    </select>
                                </div>

                            </div>

                            <div className="quantity-row">

                                <div>
                                    <label>Latitude (Optional)</label>
                                    <input
                                        type="number"
                                        step="any"
                                        name="latitude"
                                        placeholder="Latitude"
                                        value={profile.latitude}
                                        onChange={handleProfileChange}
                                    />
                                </div>

                                <div>
                                    <label>Longitude (Optional)</label>
                                    <input
                                        type="number"
                                        step="any"
                                        name="longitude"
                                        placeholder="Longitude"
                                        value={profile.longitude}
                                        onChange={handleProfileChange}
                                    />
                                </div>

                            </div>

                            <button
                                type="submit"
                                className="register-button"
                            >
                                Register NGO Profile
                            </button>

                        </form>

                        <p className="form-bottom-text">
                            FoodSurplus — Reducing food waste,
                            feeding communities.
                        </p>

                    </div>

                </section>

            ) : (

                /* REGISTERED NGO DASHBOARD */

                <>

                    <header className="dashboard-header">
                        <div>
                            <h1>FoodSurplus</h1>
                            <p>NGO Dashboard</p>
                        </div>

                        <button onClick={logout}>
                            Logout
                        </button>
                    </header>

                    <main className="dashboard-content">

                        <h2 className="welcome-heading">
                            Welcome, {user.name}!
                        </h2>

                        <section className="dashboard-card">
                            <h2>Organization Profile</h2>

                            <p>
                                <strong>Name:</strong>{" "}
                                {ngo.organizationName}
                            </p>

                            <p>
                                <strong>Email:</strong> {ngo.email}
                            </p>

                            <p>
                                <strong>Address:</strong> {ngo.address}
                            </p>

                            <p>
                                <strong>Food Requirement:</strong>{" "}
                                {ngo.requiredQuantity} {ngo.unit}
                            </p>
                        </section>

                        <section className="dashboard-card">
                            <h2>Available Food Donations</h2>

                            {donations.length === 0 ? (
                                <p>No available food donations right now.</p>
                            ) : (
                                <div className="table-container">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Food</th>
                                                <th>Category</th>
                                                <th>Available Quantity</th>
                                                <th>Unit</th>
                                                <th>Expiry</th>
                                                <th>Request Quantity</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {donations.map(donation => (
                                                <tr key={donation.id}>
                                                    <td>{donation.foodName}</td>
                                                    <td>{donation.category}</td>
                                                    <td>
                                                        {donation.quantity -
                                                            (donation.allocatedQuantity || 0)}
                                                    </td>
                                                    <td>{donation.unit}</td>
                                                    <td>{donation.expiresAt}</td>
                                                    <td>
                                                        <input
                                                            type="number"
                                                            min="0.01"
                                                            step="0.01"
                                                            placeholder="Quantity"
                                                            value={
                                                                quantities[donation.id] || ""
                                                            }
                                                            onChange={e =>
                                                                setQuantities({
                                                                    ...quantities,
                                                                    [donation.id]: e.target.value
                                                                })
                                                            }
                                                        />
                                                    </td>
                                                    <td>
                                                        <button
                                                            onClick={() =>
                                                                sendFoodRequest(donation.id)
                                                            }
                                                        >
                                                            Request Food
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>

                        <section className="dashboard-card">
                            <h2>My Food Requests</h2>

                            {requests.length === 0 ? (
                                <p>You haven't submitted any food requests.</p>
                            ) : (
                                <div className="table-container">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Request ID</th>
                                                <th>Donation ID</th>
                                                <th>Quantity</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {requests.map(request => (
                                                <tr key={request.id}>
                                                    <td>{request.id}</td>
                                                    <td>{request.donationId}</td>
                                                    <td>{request.requestedQuantity}</td>
                                                    <td>
                                                        <span className={`status ${request.status?.toLowerCase()}`}>
                                                            {request.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>

                        <section className="dashboard-card">
                            <h2>Delivery Tracking</h2>

                            {deliveries.length === 0 ? (
                                <p>No deliveries assigned yet.</p>
                            ) : (
                                <div className="table-container">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Delivery ID</th>
                                                <th>Pickup Address</th>
                                                <th>Delivery Address</th>
                                                <th>Status</th>
                                                <th>Receipt</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {deliveries.map(delivery => (
                                                <tr key={delivery.id}>
                                                    <td>{delivery.id}</td>
                                                    <td>{delivery.pickupAddress}</td>
                                                    <td>{delivery.deliveryAddress}</td>
                                                    <td>{delivery.status}</td>
                                                    <td>
                                                        {delivery.receiptConfirmed ? (
                                                            "Received"
                                                        ) : delivery.status === "DELIVERED" ? (
                                                            <button
                                                                onClick={() =>
                                                                    confirmReceipt(delivery.id)
                                                                }
                                                            >
                                                                Confirm Receipt
                                                            </button>
                                                        ) : (
                                                            "Awaiting delivery"
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>

                    </main>
                </>
            )}

        </div>
    );
}

export default NGODashboard;
