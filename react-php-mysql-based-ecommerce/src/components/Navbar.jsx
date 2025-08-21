// Navbar.js
import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
// import { AuthContext } from './AuthContext';
import { AuthContext } from '../AuthContext';
import { useCart } from '../CartContext';

const Navbar = ()=> {
    const { authData, logout } = useContext(AuthContext);
    const { cart } = useCart();
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [forceUpdate, setForceUpdate] = useState(0);
    
    // Calculate total items in cart with fallback
    const cartItemCount = cart && cart.length > 0 
        ? cart.reduce((total, item) => total + (item.quantity || 0), 0) 
        : 0;
    
    // Track cart changes and force re-render
    useEffect(() => {
        console.log('Cart updated in Navbar:', cart);
        console.log('New cart item count:', cartItemCount);
        // Force component re-render when cart changes
        setForceUpdate(prev => prev + 1);
    }, [cart]);
    
// console.log(authData);
    const handleLogout = () => {
        console.log('Logout clicked');
        logout();
        // Optionally, you can redirect the user to the login page after logout
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery('');
        }
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top" data-aos="fade-down">
            <div className="container-fluid px-3">
                <Link className="navbar-brand" to="/" data-aos="fade-right" data-aos-delay="100">
                    My App
                </Link>
                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#navbarNav"
                    aria-controls="navbarNav"
                    aria-expanded="false"
                    aria-label="Toggle navigation"
                    data-aos="fade-left"
                    data-aos-delay="200"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>
                <div className="collapse navbar-collapse" id="navbarNav" data-aos="fade-down" data-aos-delay="300">
                    <ul className="navbar-nav me-auto">
                        <li className="nav-item" data-aos="fade-down" data-aos-delay="400">
                            <Link className="nav-link" to="/">
                                Home
                            </Link>
                        </li>
                        {authData?.user && (
                            <li className="nav-item" data-aos="fade-down" data-aos-delay="500">
                                <Link className="nav-link" to="/products">
                                    Products
                                </Link>
                            </li>
                        )}
                        {authData?.user ? (
                            <>
                                <li className="nav-item" data-aos="fade-down" data-aos-delay="600">
                                    <Link className="nav-link position-relative" to="/cart">
                                        <i className="fas fa-shopping-cart me-1"></i>
                                        Cart
                                        <span 
                                            className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                                            style={{
                                                fontSize: '0.7rem',
                                                minWidth: '20px',
                                                height: '20px',
                                                display: cartItemCount > 0 ? 'flex' : 'none',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                zIndex: 1000,
                                                border: '2px solid white',
                                                boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                                            }}
                                        >
                                            {cartItemCount || 0}
                                            <span className="visually-hidden">items in cart</span>
                                        </span>
                                    </Link>
                                </li>
                                {
                                    authData?.user?.role === '2' && (
                                        <li className="nav-item" data-aos="fade-down" data-aos-delay="700">
                                            <Link className="nav-link" to="/orders">
                                                Orders
                                            </Link>
                                        </li>
                                    )
                                }
                                <li className="nav-item" data-aos="fade-down" data-aos-delay="700">
                                    <Link className="nav-link" to="/my-orders">
                                        My Orders
                                    </Link>
                                </li>
                                <li className="nav-item" data-aos="fade-down" data-aos-delay="800">
                                    <button className="btn btn-link nav-link" onClick={handleLogout}>
                                        Logout
                                    </button>
                                </li>
                            </>) :
                            <>
                                <li className="nav-item" data-aos="fade-down" data-aos-delay="600">
                                    <Link className="nav-link" to="/registration">
                                        Registration
                                    </Link>
                                </li>
                                <li className="nav-item" data-aos="fade-down" data-aos-delay="700">
                                    <Link className="nav-link" to="/login">
                                        Login
                                    </Link>
                                </li>
                            </>}
                    </ul>
                    
                    {/* Search Form */}
                    {authData?.user && (
                        <div className="d-flex ms-auto" data-aos="fade-left" data-aos-delay="900">
                            <form className="d-flex" onSubmit={handleSearch}>
                                <div className="input-group">
                                    <input
                                        className="form-control"
                                        type="search"
                                        placeholder="Search products..."
                                        aria-label="Search"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        style={{ 
                                            minWidth: '150px',
                                            maxWidth: '200px',
                                            fontSize: '0.9rem'
                                        }}
                                    />
                                    <button className="btn btn-outline-light btn-sm" type="submit" title="Search">
                                        <i className="fas fa-search"></i>
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
