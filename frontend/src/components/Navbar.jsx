import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const userJson = localStorage.getItem("user");
  const user = userJson ? JSON.parse(userJson) : null;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="nav-left">
        <span className="nav-brand">E-Vote</span>
        <Link to="/" className="nav-link">
          Home
        </Link>
        {user && user.role === "voter" && (
          <Link to="/dashboard" className="nav-link">
            My Elections
          </Link>
        )}
        {user && user.role === "admin" && (
          <Link to="/admin" className="nav-link">
            Admin Panel
          </Link>
        )}
      </div>
      <div className="nav-right">
        {!user && (
          <>
            <Link to="/register" className="nav-link">
              Register
            </Link>
            <Link to="/login" className="nav-link">
              Login
            </Link>
          </>
        )}
        {user && (
          <>
            <span className="tag">
              {user.name} · {user.role.toUpperCase()}
            </span>
            <button onClick={handleLogout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}
