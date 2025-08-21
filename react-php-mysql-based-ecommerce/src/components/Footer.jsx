import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="bg-dark text-light py-5 mt-5">
            <div className="container">
                <div className="row">
                    {/* Company Info */}
                    <div className="col-lg-4 col-md-6 mb-4">
                        <h5 className="fw-bold mb-3">
                            <i className="fas fa-shopping-cart me-2 text-primary"></i>
                            Our E-Commerce
                        </h5>
                        <p className="text-muted mb-3">
                            We are a trusted online shopping platform in Bangladesh. 
                            Delivering the best products at the best prices to your doorstep.
                        </p>
                        <div className="d-flex gap-3">
                            <a href="#" className="text-light fs-4 hover-primary">
                                <i className="fab fa-facebook-f"></i>
                            </a>
                            <a href="#" className="text-light fs-4 hover-primary">
                                <i className="fab fa-twitter"></i>
                            </a>
                            <a href="#" className="text-light fs-4 hover-primary">
                                <i className="fab fa-instagram"></i>
                            </a>
                            <a href="#" className="text-light fs-4 hover-primary">
                                <i className="fab fa-youtube"></i>
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="col-lg-2 col-md-6 mb-4">
                        <h6 className="fw-bold mb-3">Quick Links</h6>
                        <ul className="list-unstyled">
                            <li className="mb-2">
                                <Link to="/" className=" text-decoration-none ">
                                    <i className="fas fa-home me-2"></i>Home
                                </Link>
                            </li>
                            <li className="mb-2">
                                <Link to="/products" className="text-decoration-none ">
                                    <i className="fas fa-shopping-bag me-2"></i>Products
                                </Link>
                            </li>
                            <li className="mb-2">
                                <Link to="/categories" className="text-decoration-none ">
                                    <i className="fas fa-list me-2"></i>Categories
                                </Link>
                            </li>
                            <li className="mb-2">
                                <Link to="/about" className="text-decoration-none ">
                                    <i className="fas fa-info-circle me-2"></i>About Us
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Customer Service */}
                    <div className="col-lg-3 col-md-6 mb-4">
                        <h6 className="fw-bold mb-3">Customer Service</h6>
                        <ul className="list-unstyled">
                            <li className="mb-2">
                                <Link to="/contact" className="text-decoration-none ">
                                    <i className="fas fa-phone me-2"></i>Contact
                                </Link>
                            </li>
                            <li className="mb-2">
                                <Link to="/help" className="text-decoration-none ">
                                    <i className="fas fa-question-circle me-2"></i>Help
                                </Link>
                            </li>
                            <li className="mb-2">
                                <Link to="/return-policy" className="text-decoration-none ">
                                    <i className="fas fa-undo me-2"></i>Return Policy
                                </Link>
                            </li>
                            <li className="mb-2">
                                <Link to="/privacy" className="text-decoration-none ">
                                    <i className="fas fa-shield-alt me-2"></i>Privacy Policy
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div className="col-lg-3 col-md-6 mb-4">
                        <h6 className="fw-bold mb-3">Contact Information</h6>
                        <div className="contact-info">
                            <div className="mb-3">
                                <i className="fas fa-map-marker-alt me-2 text-primary"></i>
                                <span className="">
                                    Dhaka, Bangladesh
                                </span>
                            </div>
                            <div className="mb-3">
                                <i className="fas fa-phone me-2 text-primary"></i>
                                <span className="">
                                    +880 1712-345678
                                </span>
                            </div>
                            <div className="mb-3">
                                <i className="fas fa-envelope me-2 text-primary"></i>
                                <span className="">
                                    info@ecommerce.com
                                </span>
                            </div>
                            <div className="mb-3">
                                <i className="fas fa-clock me-2 text-primary"></i>
                                <span className="">
                                    24/7 Customer Support
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <hr className="my-4 border-secondary" />

                {/* Bottom Footer */}
                <div className="row align-items-center">
                    <div className="col-md-6">
                        <p className=" mb-0">
                            © {new Date().getFullYear()} Our E-Commerce. All rights reserved.
                        </p>
                    </div>
                    <div className="col-md-6 text-md-end">
                        <div className="payment-methods">
                            <span className=" me-3">Payment Methods:</span>
                            <i className="fab fa-cc-visa fs-4 me-2 text-primary"></i>
                            <i className="fab fa-cc-mastercard fs-4 me-2 text-warning"></i>
                            <i className="fas fa-mobile-alt fs-4 me-2 text-success"></i>
                            <span className="badge bg-primary me-2">bKash</span>
                            <span className="badge bg-success">Nagad</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Custom CSS for hover effects */}
            <style jsx>{`
                .hover-primary:hover {
                    color: #0d6efd !important;
                    transition: color 0.3s ease;
                }
                
                .contact-info i {
                    width: 20px;
                }
                
                footer a:hover {
                    transform: translateY(-2px);
                    transition: transform 0.3s ease;
                }
                
                .payment-methods i:hover {
                    transform: scale(1.1);
                    transition: transform 0.3s ease;
                }
            `}</style>
        </footer>
    );
};

export default Footer;
