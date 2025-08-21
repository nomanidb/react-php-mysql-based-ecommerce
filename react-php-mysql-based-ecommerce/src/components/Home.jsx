import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from './../AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import API_URL from '../config';

export const Home = () => {
    const { authData } = useContext(AuthContext);
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategoryId, setSelectedCategoryId] = useState(null);
    const [subcategories, setSubcategories] = useState([]);
    const [loadingSubcategories, setLoadingSubcategories] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryProducts, setCategoryProducts] = useState([]);
    const [loadingProducts, setLoadingProducts] = useState(false);


    
 
                    

    // Fetch categories on component mount
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await fetch(`${API_URL}getCategories.php`);
                const data = await response.json();
                setCategories(data.slice(0, 6)); // Show only first 6 categories
                setLoading(false);
            } catch (error) {
                console.error('Error fetching categories:', error);
                setLoading(false);
            }
        };

        fetchCategories();
    }, []);

    // Fetch subcategories when a category is selected
    const fetchSubcategories = async (categoryId) => {
        setLoadingSubcategories(true);
        try {
            const response = await fetch(`${API_URL}getSubcategories.php?category_id=${categoryId}`);
            const data = await response.json();
            setSubcategories(Array.isArray(data) ? data : []);
            setSelectedCategoryId(categoryId);
        } catch (error) {
            console.error('Error fetching subcategories:', error);
            setSubcategories([]);
        }
        setLoadingSubcategories(false);
    };

    // Fetch products for selected category
    const fetchCategoryProducts = async (categoryId) => {
        setLoadingProducts(true);
        console.log('Fetching products for category:', categoryId);
        
        try {
            const apiUrl = `${API_URL}products.php?category=${categoryId}&status=active`;
            console.log('API URL:', apiUrl);
            
            const response = await fetch(apiUrl);
            const data = await response.json();
            
            console.log('API Response:', data);
            console.log('Total products found:', data.length);
            
            const filteredProducts = Array.isArray(data) ? data.slice(0, 8) : [];
            console.log('Products to display:', filteredProducts);
            
            setCategoryProducts(filteredProducts);
        } catch (error) {
            console.error('Error fetching category products:', error);
            setCategoryProducts([]);
        }
        setLoadingProducts(false);
    };

    // Handle category click
    const handleCategoryClick = (categoryId) => {
        if (selectedCategoryId === categoryId) {
            // If same category clicked, hide subcategories and products
            setSelectedCategoryId(null);
            setSubcategories([]);
            setCategoryProducts([]);
        } else {
            // Fetch both subcategories and products for new category
            fetchSubcategories(categoryId);
            fetchCategoryProducts(categoryId);
        }
    };

    // Handle search
    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
        }
    };
    
    return (
        <>
            <style jsx>{`
                .hover-lift {
                    transition: transform 0.3s ease, box-shadow 0.3s ease;
                }
                .hover-lift:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 8px 25px rgba(0,0,0,0.15) !important;
                }
                .category-card:hover {
                    transform: translateY(-3px);
                    box-shadow: 0 6px 20px rgba(0,0,0,0.1) !important;
                }
                .subcategory-card:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 15px rgba(0,0,0,0.1) !important;
                }
            `}</style>
            {/* Hero Section */}
            <section className="hero-section bg-gradient-primary text-white py-5" style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                minHeight: '70vh',
                display: 'flex',
                alignItems: 'center'
            }}>
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col-lg-6" data-aos="fade-right">
                            <h1 className="display-3 fw-bold mb-4">
                                Find Your Dream Products
                            </h1>
                            <p className="lead mb-4 fs-5">
                                Discover amazing products at great prices. Shop with confidence and enjoy fast, secure delivery to your doorstep.
                            </p>
                            
                            {/* Search Box */}
                            {authData?.user && (
                                <div className="mb-4" data-aos="fade-up" data-aos-delay="300">
                                    <form onSubmit={handleSearch} className="d-flex">
                                        <div className="input-group input-group-lg" style={{ maxWidth: '500px' }}>
                                            <input
                                                type="search"
                                                className="form-control"
                                                placeholder="Search for products, categories..."
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                style={{ 
                                                    borderRadius: '25px 0 0 25px',
                                                    border: '2px solid rgba(255,255,255,0.3)',
                                                    backgroundColor: 'rgba(255,255,255,0.9)'
                                                }}
                                            />
                                            <button 
                                                className="btn btn-warning" 
                                                type="submit"
                                                style={{ 
                                                    borderRadius: '0 25px 25px 0',
                                                    border: '2px solid rgba(255,255,255,0.3)',
                                                    borderLeft: 'none'
                                                }}
                                            >
                                                <i className="fas fa-search"></i>
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            )}
                            
                            <div className="d-flex flex-wrap gap-3">
                                <Link to="/products" className="btn btn-light btn-lg px-4 py-2 fw-semibold">
                                    <i className="fas fa-shopping-bag me-2"></i>
                                    Shop Now
                                </Link>
                                {!authData?.user && (
                                    <Link to="/registration" className="btn btn-outline-light btn-lg px-4 py-2">
                                        <i className="fas fa-user-plus me-2"></i>
                                        Sign Up
                                    </Link>
                                )}
                            </div>
                        </div>
                        <div className="col-lg-6 text-center" data-aos="fade-left" data-aos-delay="200">
                            <div className="hero-image">
                                <i className="fas fa-shopping-cart" style={{ fontSize: '15rem', opacity: '0.3' }}></i>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-5 bg-light">
                <div className="container">
                    <div className="row text-center mb-5">
                        <div className="col-lg-8 mx-auto">
                            <h2 className="display-5 fw-bold mb-3" data-aos="fade-up">
                                Why Choose Us?
                            </h2>
                            <p className="leadtext-muted " data-aos="fade-up" data-aos-delay="100">
                                We are committed to providing you with the best shopping experience
                            </p>
                        </div>
                    </div>
                    <div className="row mt-5">
                        <div className="col-md-4 mb-4" data-aos="fade-up" data-aos-delay="300">
                            <div className="card h-100 shadow-sm">
                                <div className="card-body text-center">
                                    <i className="fas fa-shopping-cart fa-3x text-primary mb-3"></i>
                                    <h5 className="card-title">Easy Shopping</h5>
                                    <p className="card-text">Browse through our extensive collection of products with ease.</p>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4 mb-4" data-aos="fade-up" data-aos-delay="400">
                            <div className="card h-100 shadow-sm">
                                <div className="card-body text-center">
                                    <i className="fas fa-shipping-fast fa-3x text-success mb-3"></i>
                                    <h5 className="card-title">Fast Delivery</h5>
                                    <p className="card-text">Get your orders delivered quickly and securely to your doorstep.</p>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4 mb-4" data-aos="fade-up" data-aos-delay="500">
                            <div className="card h-100 shadow-sm">
                                <div className="card-body text-center">
                                    <i className="fas fa-shield-alt fa-3x text-warning mb-3"></i>
                                    <h5 className="card-title">Secure Payments</h5>
                                    <p className="card-text">Shop with confidence with our secure payment processing system.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Categories Section */}
            <section className="py-5 bg-white">
                <div className="container">
                    <div className="row text-center mb-5">
                        <div className="col-lg-8 mx-auto">
                            <h2 className="display-5 fw-bold mb-3" data-aos="fade-up">
                                Shop by Category
                            </h2>
                            <p className="lead text-muted" data-aos="fade-up" data-aos-delay="100">
                                Explore our wide range of product categories
                            </p>
                        </div>
                    </div>
                    
                    {loading ? (
                        <div className="text-center">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="row">
                                {categories.map((category, index) => (
                                    <div key={category.id} className="col-lg-2 col-md-4 col-sm-6 mb-4" data-aos="fade-up" data-aos-delay={100 * (index + 1)}>
                                        <div 
                                            className={`category-card text-center p-4 h-100 border rounded-3 shadow-sm hover-lift cursor-pointer ${selectedCategoryId === category.id ? 'border-primary bg-light' : ''}`}
                                            onClick={() => handleCategoryClick(category.id)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <div className="category-icon mb-3">
                                                <img 
                                                    src={`${API_URL}productimages/${category.image}`} 
                                                    alt={category.name}
                                                    className="img-fluid rounded-circle"
                                                    style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                                                    onError={(e) => {
                                                        e.target.src = 'https://via.placeholder.com/80x80?text=' + category.name.charAt(0);
                                                    }}
                                                />
                                            </div>
                                            <h5 className="fw-bold text-dark mb-2">{category.name}</h5>
                                            <p className="text-muted small mb-2">{category.description}</p>
                                            <small className="text-primary">
                                                <i className="fas fa-mouse-pointer me-1"></i>
                                                Click to see subcategories
                                            </small>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Subcategories Section */}
                            {selectedCategoryId && (
                                <div className="mt-5" data-aos="fade-up">
                                    <div className="row">
                                        <div className="col-12">
                                            <h4 className="text-center mb-4">
                                                <i className="fas fa-layer-group me-2 text-primary"></i>
                                                Subcategories for {categories.find(cat => cat.id === selectedCategoryId)?.name}
                                            </h4>
                                            
                                            {loadingSubcategories ? (
                                                <div className="text-center">
                                                    <div className="spinner-border text-primary" role="status">
                                                        <span className="visually-hidden">Loading subcategories...</span>
                                                    </div>
                                                </div>
                                            ) : subcategories.length > 0 ? (
                                                <div className="row justify-content-center">
                                                    {subcategories.map((subcategory, index) => (
                                                        <div key={subcategory.id} className="col-lg-3 col-md-4 col-sm-6 mb-3" data-aos="zoom-in" data-aos-delay={100 * (index + 1)}>
                                                            <Link to={`/products?subcategory=${subcategory.id}`} className="text-decoration-none">
                                                                <div className="subcategory-card p-3 border rounded-3 shadow-sm hover-lift bg-white">
                                                                    <div className="text-center">
                                                                        <i className="fas fa-tag fa-2x text-secondary mb-2"></i>
                                                                        <h6 className="fw-bold text-dark mb-1">{subcategory.name}</h6>
                                                                        <small className="text-muted">
                                                                            <i className="fas fa-arrow-right me-1"></i>
                                                                            View Products
                                                                        </small>
                                                                    </div>
                                                                </div>
                                                            </Link>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="text-center text-muted">
                                                    <i className="fas fa-info-circle fa-2x mb-2"></i>
                                                    <p>No subcategories found for this category.</p>
                                                </div>
                                            )}
                                            
                                            <div className="text-center mt-4">
                                                <Link to={`/products?category=${selectedCategoryId}`} className="btn btn-primary me-3">
                                                    <i className="fas fa-shopping-bag me-2"></i>
                                                    View All Products in Category
                                                </Link>
                                                <button 
                                                    className="btn btn-outline-secondary" 
                                                    onClick={() => {setSelectedCategoryId(null); setSubcategories([]); setCategoryProducts([]);}}
                                                >
                                                    <i className="fas fa-times me-2"></i>
                                                    Close
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Category Products Section */}
                            {selectedCategoryId && (
                                <div className="mt-5" data-aos="fade-up">
                                    <div className="row">
                                        <div className="col-12">
                                            <h4 className="text-center mb-4">
                                                <i className="fas fa-shopping-bag me-2 text-success"></i>
                                                Products in {categories.find(cat => cat.id === selectedCategoryId)?.name}
                                            </h4>
                                            
                                            {loadingProducts ? (
                                                <div className="text-center">
                                                    <div className="spinner-border text-success" role="status">
                                                        <span className="visually-hidden">Loading products...</span>
                                                    </div>
                                                </div>
                                            ) : categoryProducts.length > 0 ? (
                                                <div className="row">
                                                    {categoryProducts.map((product, index) => (
                                                        <div key={product.id} className="col-lg-3 col-md-4 col-sm-6 mb-4" data-aos="zoom-in" data-aos-delay={100 * (index + 1)}>
                                                            <div className="card h-100 shadow-sm hover-lift">
                                                                <div className="position-relative">
                                                                    <img 
                                                                        src={`${API_URL}productimages/${product.images}`} 
                                                                        className="card-img-top" 
                                                                        alt={product.name}
                                                                        style={{ height: '200px', objectFit: 'cover' }}
                                                                        onError={(e) => {
                                                                            e.target.src = 'https://via.placeholder.com/200x200?text=No+Image';
                                                                        }}
                                                                    />
                                                                    <div className="position-absolute top-0 end-0 m-2">
                                                                        <span className="badge bg-success">৳{product.price}</span>
                                                                    </div>
                                                                </div>
                                                                <div className="card-body d-flex flex-column">
                                                                    <h6 className="card-title fw-bold text-truncate">{product.name}</h6>
                                                                    <p className="card-text text-muted small flex-grow-1" style={{ 
                                                                        display: '-webkit-box',
                                                                        WebkitLineClamp: 2,
                                                                        WebkitBoxOrient: 'vertical',
                                                                        overflow: 'hidden'
                                                                    }}>
                                                                        {product.description}
                                                                    </p>
                                                                    <div className="mt-auto">
                                                                        <Link 
                                                                            to={`/products?subcategory=${product.subcategory_id}`} 
                                                                            className="btn btn-outline-primary btn-sm w-100"
                                                                        >
                                                                            <i className="fas fa-eye me-1"></i>
                                                                            View Details
                                                                        </Link>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="text-center text-muted">
                                                    <i className="fas fa-box-open fa-2x mb-2"></i>
                                                    <p>No products found in this category.</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                    
                    <div className="text-center mt-4">
                        <Link to="/products" className="btn btn-primary btn-lg">
                            <i className="fas fa-th-large me-2"></i>
                            View All Categories
                        </Link>
                    </div>
                </div>
            </section>

            {/* Statistics Section */}
            <section className="py-5 bg-white">
                <div className="container">
                    <div className="row text-center">
                        <div className="col-md-3 mb-4" data-aos="fade-up" data-aos-delay="100">
                            <div className="stat-item">
                                <h3 className="display-4 fw-bold text-primary mb-2">1000+</h3>
                                <p className="text-muted">Happy Customers</p>
                            </div>
                        </div>
                        <div className="col-md-3 mb-4" data-aos="fade-up" data-aos-delay="200">
                            <div className="stat-item">
                                <h3 className="display-4 fw-bold text-success mb-2">500+</h3>
                                <p className="text-muted">Products</p>
                            </div>
                        </div>
                        <div className="col-md-3 mb-4" data-aos="fade-up" data-aos-delay="300">
                            <div className="stat-item">
                                <h3 className="display-4 fw-bold text-warning mb-2">24/7</h3>
                                <p className="text-muted">Customer Support</p>
                            </div>
                        </div>
                        <div className="col-md-3 mb-4" data-aos="fade-up" data-aos-delay="400">
                            <div className="stat-item">
                                <h3 className="display-4 fw-bold text-info mb-2">99%</h3>
                                <p className="text-muted">On-time Delivery</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Products Section */}
            <section className="py-5 bg-light">
                <div className="container">
                    <div className="row text-center mb-5">
                        <div className="col-lg-8 mx-auto">
                            <h2 className="display-5 fw-bold mb-3" data-aos="fade-up">
                                Featured Products
                            </h2>
                            <p className="lead text-muted" data-aos="fade-up" data-aos-delay="100">
                                Discover our handpicked selection of trending products
                            </p>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-md-4 mb-4" data-aos="fade-up" data-aos-delay="200">
                            <div className="card border-0 shadow-sm h-100">
                                <div className="card-body text-center p-4">
                                    <i className="fas fa-star fa-3x text-warning mb-3"></i>
                                    <h5 className="card-title fw-bold">Best Sellers</h5>
                                    <p className="card-text text-muted">Top-rated products loved by our customers</p>
                                    <Link to="/products?sort=bestseller" className="btn btn-outline-primary">
                                        View Best Sellers
                                    </Link>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4 mb-4" data-aos="fade-up" data-aos-delay="300">
                            <div className="card border-0 shadow-sm h-100">
                                <div className="card-body text-center p-4">
                                    <i className="fas fa-fire fa-3x text-danger mb-3"></i>
                                    <h5 className="card-title fw-bold">Hot Deals</h5>
                                    <p className="card-text text-muted">Limited time offers you don't want to miss</p>
                                    <Link to="/products?sort=deals" className="btn btn-outline-danger">
                                        Shop Deals
                                    </Link>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4 mb-4" data-aos="fade-up" data-aos-delay="400">
                            <div className="card border-0 shadow-sm h-100">
                                <div className="card-body text-center p-4">
                                    <i className="fas fa-clock fa-3x text-success mb-3"></i>
                                    <h5 className="card-title fw-bold">New Arrivals</h5>
                                    <p className="card-text text-muted">Latest products just added to our collection</p>
                                    <Link to="/products?sort=newest" className="btn btn-outline-success">
                                        See New Items
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Newsletter Section */}
            <section className="py-5 bg-primary text-white">
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col-lg-6" data-aos="fade-right">
                            <h3 className="fw-bold mb-3">
                                <i className="fas fa-envelope me-2"></i>
                                Stay Updated with Our Newsletter
                            </h3>
                            <p className="lead mb-0">
                                Get the latest deals, new arrivals, and exclusive offers delivered to your inbox.
                            </p>
                        </div>
                        <div className="col-lg-6" data-aos="fade-left">
                            <div className="d-flex gap-2 mt-3 mt-lg-0">
                                <input 
                                    type="email" 
                                    className="form-control form-control-lg" 
                                    placeholder="Enter your email address"
                                />
                                <button className="btn btn-light btn-lg px-4">
                                    <i className="fas fa-paper-plane me-2"></i>
                                    Subscribe
                                </button>
                            </div>
                            <small className="text-light opacity-75 mt-2 d-block">
                                We respect your privacy. Unsubscribe at any time.
                            </small>
                        </div>
                    </div>
                </div>
            </section>

            {/* Testimonials Section */}
            <section className="py-5 bg-white">
                <div className="container">
                    <div className="row text-center mb-5">
                        <div className="col-lg-8 mx-auto">
                            <h2 className="display-5 fw-bold mb-3" data-aos="fade-up">
                                What Our Customers Say
                            </h2>
                            <p className="lead text-muted" data-aos="fade-up" data-aos-delay="100">
                                Real reviews from real customers
                            </p>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-md-4 mb-4" data-aos="fade-up" data-aos-delay="200">
                            <div className="card border-0 shadow-sm h-100">
                                <div className="card-body p-4">
                                    <div className="text-center mb-3">
                                        <div className="text-warning mb-2">
                                            <i className="fas fa-star"></i>
                                            <i className="fas fa-star"></i>
                                            <i className="fas fa-star"></i>
                                            <i className="fas fa-star"></i>
                                            <i className="fas fa-star"></i>
                                        </div>
                                        <img 
                                            src="../assets/images/download.jpg" 
                                            alt="Customer" 
                                            className="rounded-circle mb-2"
                                            style={{ width: '60px', height: '60px' }}
                                        />
                                        <h6 className="fw-bold">Liza Akter</h6>
                                        <small className="text-muted">Verified Buyer</small>
                                    </div>
                                    <p className="text-muted text-center">
                                        "Excellent service and fast delivery! The products are exactly as described. 
                                        Will definitely shop here again."
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4 mb-4" data-aos="fade-up" data-aos-delay="300">
                            <div className="card border-0 shadow-sm h-100">
                                <div className="card-body p-4">
                                    <div className="text-center mb-3">
                                        <div className="text-warning mb-2">
                                            <i className="fas fa-star"></i>
                                            <i className="fas fa-star"></i>
                                            <i className="fas fa-star"></i>
                                            <i className="fas fa-star"></i>
                                            <i className="fas fa-star"></i>
                                        </div>
                                        <img 
                                            src="../assets/images/images (2).jpg" 
                                            alt="Customer" 
                                            className="rounded-circle mb-2"
                                            style={{ width: '60px', height: '60px' }}
                                        />
                                        <h6 className="fw-bold">Nila Ahmed</h6>
                                        <small className="text-muted">Verified Buyer</small>
                                    </div>
                                    <p className="text-muted text-center">
                                        "Amazing variety of products and competitive prices. 
                                        Customer support is very helpful and responsive."
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4 mb-4" data-aos="fade-up" data-aos-delay="400">
                            <div className="card border-0 shadow-sm h-100">
                                <div className="card-body p-4">
                                    <div className="text-center mb-3">
                                        <div className="text-warning mb-2">
                                            <i className="fas fa-star"></i>
                                            <i className="fas fa-star"></i>
                                            <i className="fas fa-star"></i>
                                            <i className="fas fa-star"></i>
                                            <i className="fas fa-star"></i>
                                        </div>
                                        <img 
                                            src="../assets/images/download.jpg" 
                                            alt="Customer" 
                                            className="rounded-circle mb-2"
                                            style={{ width: '60px', height: '60px' }}
                                        />
                                        <h6 className="fw-bold">Lima Akter</h6>
                                        <small className="text-muted">Verified Buyer</small>
                                    </div>
                                    <p className="text-muted text-center">
                                        "Great shopping experience! Easy to navigate website, 
                                        secure payment, and quick delivery. Highly recommended!"
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Call to Action Section */}
            <section className="py-5" style={{
                background: 'linear-gradient(45deg, #f093fb 0%, #f5576c 100%)'
            }}>
                <div className="container text-center text-white">
                    <div className="row">
                        <div className="col-lg-8 mx-auto" data-aos="zoom-in">
                            <h2 className="display-5 fw-bold mb-4">
                                Start Your Shopping Journey Today
                            </h2>
                            <p className="lead mb-4">
                                Choose from thousands of products and find exactly what you're looking for
                            </p>
                            <div className="d-flex justify-content-center gap-3 flex-wrap">
                                <Link to="/products" className="btn btn-light btn-lg px-4 py-2 fw-semibold">
                                    <i className="fas fa-shopping-bag me-2"></i>
                                    Browse Products
                                </Link>
                                {!authData?.user && (
                                    <>
                                        <Link to="/registration" className="btn btn-outline-light btn-lg px-4 py-2">
                                            <i className="fas fa-user-plus me-2"></i>
                                            Sign Up
                                        </Link>
                                        <Link to="/login" className="btn btn-outline-light btn-lg px-4 py-2">
                                            <i className="fas fa-sign-in-alt me-2"></i>
                                            Login
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}