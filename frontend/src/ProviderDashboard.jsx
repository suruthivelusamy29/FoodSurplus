
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "./ProviderDashboard.css";

function ProviderDashboard() {
    const navigate = useNavigate();

    const user = JSON.parse(
        localStorage.getItem("loggedInUser") || "null"
    );

    const API = "http://localhost:8080/api";

    const [donations, setDonations] = useState([]);
    const [requests, setRequests] = useState([]);
    const [ngoDetails, setNgoDetails] = useState({});
    const [loadingRequests, setLoadingRequests] = useState(false);
    const [loadingDonations, setLoadingDonations] = useState(false);

    const [form, setForm] = useState({
        providerName: user?.name || "",
        foodName: "",
        category: "VEG",
        quantity: "",
        unit: "KG",
        preparedAt: "",
        expiresAt: "",
        pickupAddress: ""
    });

    // LOAD PROVIDER DONATIONS
    const fetchDonations = useCallback(async () => {
        setLoadingDonations(true);

        try {
            const response = await fetch(`${API}/donations`);

            if (!response.ok) {
                throw new Error("Unable to load donations");
            }

            const data = await response.json();

            const myDonations = data.filter(
                donation => donation.providerName === user?.name
            );

            setDonations(myDonations);

            return myDonations;

        } catch (error) {
            console.error("Error loading donations:", error);
            return [];

        } finally {
            setLoadingDonations(false);
        }
    }, [user?.name]);

    // LOAD REQUESTS FOR PROVIDER DONATIONS
    const fetchRequests = useCallback(async (myDonations) => {
        setLoadingRequests(true);

        try {
            const allRequests = [];

            for (const donation of myDonations) {
                const response = await fetch(
                    `${API}/requests/donation/${donation.id}`
                );

                if (!response.ok) {
                    continue;
                }

                const data = await response.json();

                data.forEach(request => {
                    allRequests.push({
                        ...request,
                        foodName: donation.foodName,
                        category: donation.category,
                        donationUnit: donation.unit
                    });
                });
            }

            // LOAD NGO INFORMATION
            const uniqueNgoIds = [
                ...new Set(allRequests.map(request => request.ngoId))
            ];

            const ngoMap = {};

            await Promise.all(
                uniqueNgoIds.map(async ngoId => {
                    try {
                        const response = await fetch(
                            `${API}/ngos/${ngoId}`
                        );

                        if (response.ok) {
                            ngoMap[ngoId] = await response.json();
                        }
                    } catch (error) {
                        console.error("NGO loading error:", error);
                    }
                })
            );

            setNgoDetails(ngoMap);
            setRequests(allRequests);

        } catch (error) {
            console.error("Error loading food requests:", error);

        } finally {
            setLoadingRequests(false);
        }
    }, []);

    // REFRESH DASHBOARD
    const refreshDashboard = useCallback(async () => {
        const myDonations = await fetchDonations();
        await fetchRequests(myDonations);
    }, [fetchDonations, fetchRequests]);

    useEffect(() => {
        refreshDashboard();
    }, [refreshDashboard]);

    // FORM INPUT HANDLING
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // ADD FOOD DONATION
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(`${API}/donations`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ...form,
                    quantity: Number(form.quantity)
                })
            });

            if (response.ok) {
                alert("Food donation added successfully!");

                setForm(previous => ({
                    ...previous,
                    foodName: "",
                    quantity: "",
                    preparedAt: "",
                    expiresAt: "",
                    pickupAddress: ""
                }));

                await refreshDashboard();

            } else {
                const message = await response.text();
                alert("Unable to add donation: " + message);
            }

        } catch (error) {
            alert("Backend connection failed!");
            console.error(error);
        }
    };

    // APPROVE OR REJECT REQUEST
    const updateRequest = async (requestId, action) => {
        const confirmed = window.confirm(
            `Are you sure you want to ${action} this food request?`
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `${API}/provider-requests/${requestId}/${action}`,
                {
                    method: "PUT"
                }
            );

            if (response.ok) {
                alert(`Request ${action}d successfully!`);
                await refreshDashboard();

            } else {
                const message = await response.text();
                alert("Unable to update request: " + message);
            }

        } catch (error) {
            alert("Backend connection failed!");
            console.error(error);
        }
    };

    // LOGOUT
    const logout = () => {
        localStorage.removeItem("loggedInUser");
        navigate("/");
    };

    if (!user || user.role !== "FOOD_PROVIDER") {
        return (
            <div className="provider-access-denied">
                <h2>Access denied</h2>
                <p>Please login as a Food Provider.</p>
            </div>
        );
    }

    const pendingCount = requests.filter(
        request => request.status === "PENDING"
    ).length;

    const approvedCount = requests.filter(
        request => request.status === "APPROVED"
    ).length;

    return (
        <div className="provider-layout">

            {/* LEFT FOOD IMAGE PANEL */}

            <aside className="provider-visual">

                <div className="visual-brand">
                    <span className="brand-icon">🍃</span>
                    <span>FoodSurplus</span>
                </div>

                <div className="visual-message">

                    <span className="visual-tag">
                        FOOD RESCUE • COMMUNITY CARE
                    </span>

                    <h1>
                        Good food.
                        <br />
                        Greater purpose.
                    </h1>

                    <p>
                        Every meal you donate is a chance to nourish
                        someone, reduce food waste, and create a
                        better tomorrow.
                    </p>

                    <div className="visual-stat">
                        <span>🌱</span>

                        <div>
                            <strong>Share more. Waste less.</strong>
                            <small>
                                Together, we make every meal count.
                            </small>
                        </div>
                    </div>

                </div>

                <div className="visual-footer">
                    Nourishing communities, one donation at a time.
                </div>

            </aside>

            {/* RIGHT DASHBOARD */}

            <main className="provider-main">

                <div className="provider-topbar">

                    <div>
                        <span className="topbar-label">
                            PROVIDER WORKSPACE
                        </span>

                        <h2>
                            Welcome, {user.name}!
                        </h2>

                        <p>
                            Manage your donations and help feed communities.
                        </p>
                    </div>

                    <button
                        className="provider-logout"
                        onClick={logout}
                    >
                        Logout ↗
                    </button>

                </div>

                {/* SUMMARY CARDS */}

                <section className="provider-stats">

                    <div className="stat-card">
                        <span className="stat-icon">🍱</span>
                        <div>
                            <p>Total Donations</p>
                            <h3>{donations.length}</h3>
                        </div>
                    </div>

                    <div className="stat-card">
                        <span className="stat-icon">⏳</span>
                        <div>
                            <p>Pending Requests</p>
                            <h3>{pendingCount}</h3>
                        </div>
                    </div>

                    <div className="stat-card">
                        <span className="stat-icon">✓</span>
                        <div>
                            <p>Approved Requests</p>
                            <h3>{approvedCount}</h3>
                        </div>
                    </div>

                </section>

                {/* ADD DONATION */}

                <section className="provider-section">

                    <div className="section-heading">
                        <div>
                            <span className="section-eyebrow">
                                SHARE GOODNESS
                            </span>
                            <h2>Add Surplus Food</h2>
                            <p>
                                Register safe, fresh food available for donation.
                            </p>
                        </div>

                        <span className="section-emoji">🥗</span>
                    </div>

                    <form
                        className="provider-form"
                        onSubmit={handleSubmit}
                    >

                        <div className="form-field">
                            <label>Food Name</label>
                            <input
                                name="foodName"
                                placeholder="Example: Vegetable Rice"
                                value={form.foodName}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label>Food Category</label>
                            <select
                                name="category"
                                value={form.category}
                                onChange={handleChange}
                            >
                                <option value="VEG">VEG</option>
                                <option value="NON-VEG">NON-VEG</option>
                                <option value="VEGAN">VEGAN</option>
                                <option value="BAKERY">BAKERY</option>
                                <option value="FRUITS">FRUITS</option>
                                <option value="OTHER">OTHER</option>
                            </select>
                        </div>

                        <div className="form-field">
                            <label>Available Quantity</label>
                            <input
                                type="number"
                                name="quantity"
                                placeholder="Enter quantity"
                                min="0.01"
                                step="0.01"
                                value={form.quantity}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label>Measurement Unit</label>
                            <select
                                name="unit"
                                value={form.unit}
                                onChange={handleChange}
                            >
                                <option value="KG">KG</option>
                                <option value="MEALS">MEALS</option>
                                <option value="PLATES">PLATES</option>
                            </select>
                        </div>

                        <div className="form-field">
                            <label>Prepared At</label>
                            <input
                                type="datetime-local"
                                name="preparedAt"
                                value={form.preparedAt}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label>Expires At</label>
                            <input
                                type="datetime-local"
                                name="expiresAt"
                                value={form.expiresAt}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-field full-width">
                            <label>Food Pickup Address</label>
                            <input
                                name="pickupAddress"
                                placeholder="Enter complete pickup address"
                                value={form.pickupAddress}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <button
                            className="add-donation-btn"
                            type="submit"
                        >
                            + Add Food Donation
                        </button>

                    </form>

                </section>

                {/* MY DONATIONS */}

                <section className="provider-section">

                    <div className="section-heading">
                        <div>
                            <span className="section-eyebrow">
                                YOUR CONTRIBUTION
                            </span>
                            <h2>My Food Donations</h2>
                            <p>
                                View all the food you have registered.
                            </p>
                        </div>
                        <span className="section-emoji">🍲</span>
                    </div>

                    <div className="provider-table-wrap">

                        <table className="provider-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Food</th>
                                    <th>Category</th>
                                    <th>Quantity</th>
                                    <th>Unit</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {donations.map(donation => (
                                    <tr key={donation.id}>
                                        <td>#{donation.id}</td>
                                        <td className="food-name-cell">
                                            {donation.foodName}
                                        </td>
                                        <td>{donation.category}</td>
                                        <td>{donation.quantity}</td>
                                        <td>{donation.unit}</td>
                                        <td>
                                            <span className={`status-pill ${donation.status?.toLowerCase()}`}>
                                                {donation.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}

                                {donations.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="empty-cell">
                                            {loadingDonations
                                                ? "Loading donations..."
                                                : "No donations found. Add your first food donation!"}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>

                    </div>

                </section>

                {/* INCOMING REQUESTS */}

                <section className="provider-section">

                    <div className="section-heading">
                        <div>
                            <span className="section-eyebrow">
                                COMMUNITY NEEDS
                            </span>
                            <h2>Incoming Food Requests</h2>
                            <p>
                                Review requests from NGOs and respond to them.
                            </p>
                        </div>

                        <span className="section-emoji">🤝</span>
                    </div>

                    <button
                        className="refresh-btn"
                        onClick={refreshDashboard}
                        disabled={loadingRequests}
                    >
                        {loadingRequests ? "Refreshing..." : "↻ Refresh Requests"}
                    </button>

                    <div className="provider-table-wrap">

                        <table className="provider-table">
                            <thead>
                                <tr>
                                    <th>Request ID</th>
                                    <th>Donation</th>
                                    <th>Food</th>
                                    <th>Category</th>
                                    <th>NGO</th>
                                    <th>Quantity</th>
                                    <th>Unit</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {requests.map(request => {
                                    const ngo = ngoDetails[request.ngoId];

                                    return (
                                        <tr key={request.id}>
                                            <td>#{request.id}</td>

                                            <td>#{request.donationId}</td>

                                            <td className="food-name-cell">
                                                {request.foodName}
                                            </td>

                                            <td>{request.category}</td>

                                            <td>
                                                {ngo
                                                    ? ngo.organizationName
                                                    : `NGO #${request.ngoId}`}
                                            </td>

                                            <td>
                                                {request.requestedQuantity}
                                            </td>

                                            <td>
                                                {request.unit || request.donationUnit}
                                            </td>

                                            <td>
                                                <span className={`status-pill ${request.status?.toLowerCase()}`}>
                                                    {request.status}
                                                </span>
                                            </td>

                                            <td className="request-actions">
                                                {request.status === "PENDING" ? (
                                                    <>
                                                        <button
                                                            className="approve-btn"
                                                            onClick={() =>
                                                                updateRequest(request.id, "approve")
                                                            }
                                                        >
                                                            Approve
                                                        </button>

                                                        <button
                                                            className="reject-btn"
                                                            onClick={() =>
                                                                updateRequest(request.id, "reject")
                                                            }
                                                        >
                                                            Reject
                                                        </button>
                                                    </>
                                                ) : (
                                                    <span className="completed-text">
                                                        Completed
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}

                                {!loadingRequests && requests.length === 0 && (
                                    <tr>
                                        <td colSpan="9" className="empty-cell">
                                            No incoming requests yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>

                    </div>

                </section>

                <footer className="provider-footer">
                    <span>🍃 FoodSurplus</span>
                    <p>Making food count. Building a better tomorrow.</p>
                </footer>

            </main>
        </div>
    );
}

export default ProviderDashboard;
