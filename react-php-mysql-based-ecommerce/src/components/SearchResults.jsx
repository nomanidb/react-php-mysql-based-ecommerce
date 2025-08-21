import React, { useEffect, useState, useContext } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import { useCart } from '../CartContext';
import API_URL from '../config';
import '../App.css';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const { authData } = useContext(AuthContext);
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const query = searchParams.get('q');
    const category = searchParams.get('category');
    
    if (query || category) {
      setSearchQuery(query || '');
      fetchSearchResults(query, category);
    } else {
      setLoading(false);
    }
  }, [searchParams]);

  const fetchSearchResults = async (query, category) => {
    try {
      setLoading(true);
      let url = `${API_URL}searchproducts.php?`;
      
      if (query) url += `q=${encodeURIComponent(query)}&`;
      if (category) url += `category=${encodeURIComponent(category)}&`;
      url += 'limit=50';
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.status) {
        setProducts(data.products);
      } else {
        console.error('Search failed:', data.message);
        setProducts([]);
      }
    } catch (error) {
      console.error('Error fetching search results:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mt-4">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Searching products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="row">
        <div className="col-12">
          <h2 className="mb-4" data-aos="fade-down">
            {searchQuery ? `Search Results for "${searchQuery}"` : 'Search Results'}
          </h2>
          
          {products.length === 0 ? (
            <div className="text-center py-5" data-aos="fade-up">
              <i className="fas fa-search fa-3x text-muted mb-3"></i>
              <h4>No products found</h4>
              <p className="text-muted">
                {searchQuery 
                  ? `No products match your search for "${searchQuery}"`
                  : 'Please enter a search term to find products'
                }
              </p>
              <Link to="/products" className="btn btn-primary">
                Browse All Products
              </Link>
            </div>
          ) : (
            <>
              <p className="text-muted mb-4" data-aos="fade-up">
                Found {products.length} product{products.length !== 1 ? 's' : ''}
                {searchQuery && ` for "${searchQuery}"`}
              </p>
              
              <div className="row">
                {products.map((product, index) => (
                  <div className="col-md-4 mb-4" key={product.id} data-aos="fade-up" data-aos-delay={index * 100}>
                    <div className="card h-100 shadow-sm" data-aos="zoom-in" data-aos-delay={index * 150}>
                      <img 
                        src={product.images} 
                        className="card-img-top" 
                        alt={product.name} 
                        style={{ height: '200px', objectFit: 'cover' }}
                        data-aos="fade-in" 
                        data-aos-delay={index * 200} 
                      />
                      <div className="card-body d-flex flex-column">
                        <h5 className="card-title" data-aos="fade-up" data-aos-delay={index * 250}>
                          {product.name}
                        </h5>
                        <p className="card-text flex-grow-1" data-aos="fade-up" data-aos-delay={index * 300}>
                          {product.description}
                        </p>
                        <div className="mb-2" data-aos="fade-up" data-aos-delay={index * 325}>
                          <small className="text-muted">
                            Category: {product.category_name} → {product.subcategory_name}
                          </small>
                        </div>
                        <p className="card-text font-weight-bold text-primary" data-aos="fade-up" data-aos-delay={index * 350}>
                          Price: ৳{product.price}
                          {product.discount > 0 && (
                            <span className="badge bg-danger ms-2">{product.discount}% OFF</span>
                          )}
                        </p>
                        {product.hot == 1 && (
                          <span className="badge bg-warning text-dark mb-2">🔥 Hot Product</span>
                        )}
                        <div className="d-flex justify-content-between align-items-center mt-auto" data-aos="fade-up" data-aos-delay={index * 400}>
                          <Link to={`/product/${product.id}`} className="btn btn-primary">
                            View Details
                          </Link>
                          <button 
                            onClick={() => addToCart(product)} 
                            className="btn btn-success"
                          >
                            Add to Cart
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchResults;
