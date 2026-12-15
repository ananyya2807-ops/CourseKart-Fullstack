import { Link, NavLink } from 'react-router'
import { FaShoppingCart, FaGraduationCap } from 'react-icons/fa'

export default function Navbar({ user, cartCount, onLogout }) {
  const isInstructor = user && user.user_type === 'instructor'

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
          <Link to="/" className="brand-link">
            <FaGraduationCap />
            <span>CourseKart</span>
          </Link>

          <nav className="nav-links">
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/courses">Courses</NavLink>

            {user && (
              <>
                <NavLink to="/orders">My Orders</NavLink>
              </>
            )}

            {isInstructor && (
              <>
                <NavLink to="/instructor">Dashboard</NavLink>
                <NavLink to="/instructor/courses">My Courses</NavLink>
                <NavLink to="/instructor/orders">Instructor Orders</NavLink>
              </>
            )}
          </nav>
        </div>

        <div className="nav-right">
          {user ? (
            <>
              <Link to="/cart" className="btn btn-secondary btn-sm">
                <FaShoppingCart />
                <span>Cart ({Number(cartCount) || 0})</span>
              </Link>
              <span className="user-pill">
                {user.username} · {user.user_type}
              </span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={onLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
