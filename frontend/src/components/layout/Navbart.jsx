
import { Link } from "react-router-dom";

function Navbar() {
    return (
        <nav>
            <h2>Cryptofolio</h2>

            <div>
                <Link to="/dashboard">Dashboard</Link>
                {" | "}
                <Link to="/login">Login</Link>
                {" | "}
                <Link to="/register">Register</Link>
            </div>
        </nav>
    );
}

export default Navbar;
