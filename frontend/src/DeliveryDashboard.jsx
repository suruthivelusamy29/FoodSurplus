
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function DeliveryDashboard() {

    const navigate = useNavigate();

    const user = JSON.parse(
        localStorage.getItem("loggedInUser")
    );

    // Temporary delivery list until backend delivery APIs are created
    const [deliveries, setDeliveries] = useState([]);

    const updateStatus = (id, status) => {
        setDeliveries(
            deliveries.map(delivery =>
                delivery.id === id
                    ? { ...delivery, status: status }
                    : delivery
            )
        );
    };

    const logout = () => {
        localStorage.removeItem("loggedInUser");
        navigate("/");
    };

    if (!user || user.role !== "DELIVERY_PARTNER") {
        return <h2>Access denied. Please login as a Delivery Partner.</h2>;
    }

    return (
        <div className="dashboard">

            <h1>FoodSurplus</h1>

            <h2>Delivery Partner Dashboard</h2>

            <p>Welcome, {user.name}</p>

            <button onClick={logout}>Logout</button>

            <hr />

            <h2>My Delivery Tasks</h2>

            {deliveries.length === 0 ? (
                <p>No delivery tasks assigned yet.</p>
            ) : (

                <table border="1" cellPadding="10">

                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Pickup Location</th>
                            <th>NGO Location</th>
                            <th>Food</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {deliveries.map(delivery => (

                            <tr key={delivery.id}>

                                <td>{delivery.id}</td>
                                <td>{delivery.pickupAddress}</td>
                                <td>{delivery.deliveryAddress}</td>
                                <td>{delivery.foodName}</td>
                                <td>{delivery.status}</td>

                                <td>
                                    {delivery.status === "ASSIGNED" && (
                                        <button
                                            onClick={() =>
                                                updateStatus(delivery.id, "PICKED_UP")
                                            }
                                        >
                                            Confirm Pickup
                                        </button>
                                    )}

                                    {delivery.status === "PICKED_UP" && (
                                        <button
                                            onClick={() =>
                                                updateStatus(delivery.id, "IN_TRANSIT")
                                            }
                                        >
                                            Start Delivery
                                        </button>
                                    )}

                                    {delivery.status === "IN_TRANSIT" && (
                                        <button
                                            onClick={() =>
                                                updateStatus(delivery.id, "DELIVERED")
                                            }
                                        >
                                            Confirm Delivery
                                        </button>
                                    )}

                                </td>

                            </tr>

                        ))}
                    </tbody>

                </table>
            )}

        </div>
    );
}

export default DeliveryDashboard;
