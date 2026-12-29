
import { useEffect, useState } from "react";
import api from "../services/api";

function Dashboard() {
    const [message, setMessage] = useState("Connecting...");
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchHealth = async () => {
            try {
                const response = await api.get("/health");
                setMessage(response.data.message || "Backend connected!");
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to connect to backend"
                );
            }
        };

        fetchHealth();
    }, []);

    return (
        <div>
            <h1>Cryptofolio Dashboard</h1>

            <p>{message}</p>

            {error && <p>{error}</p>}
        </div>
    );
}

export default Dashboard;
