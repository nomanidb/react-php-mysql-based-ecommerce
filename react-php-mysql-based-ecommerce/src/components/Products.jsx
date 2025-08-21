import React, { useEffect, useState,useContext } from 'react';
import { AuthContext } from './../AuthContext';
import { Link, useSearchParams } from 'react-router-dom';
import './../App.css';
import { useCart } from './../CartContext';
import Swal from 'sweetalert2'
import axios from 'axios';
import API_URL from './../config';

export const Products = () => {
    const { authData } = useContext(AuthContext);
    const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchParams] = useSearchParams();
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // Use adminproducts.php for admin users to see all products (including inactive)
        // Use products.php for regular users to see only active products
        const endpoint = (authData?.user?.role === 'admin' || authData?.user?.role === '2') ? 'adminproducts.php' : 'products.php';
        const response = await fetch(`${API_URL}${endpoint}`);
        const data = await response.json();
        console.log(data);
        setProducts(data);

        // Get unique categories from the products data
        const uniqueCategories = [...new Set(data.map((product) => product.category_name))];
        setCategories(uniqueCategories);

        // Check if there's a category parameter in URL
        const categoryParam = searchParams.get('category');
        if (categoryParam) {
          // Find the category name by ID
          const categoryName = data.find(product => product.category_id == categoryParam)?.category_name;
          if (categoryName) {
            setSelectedCategory(categoryName);
          }
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      }
    };

    fetchProducts();
  }, [searchParams]);

  const handleCategoryChange = (e) => {
    setSelectedCategory(e.target.value);
  };

  const restoreProduct = async (productId) => {
    try {
      const response = await axios.post(`${API_URL}restoreproduct.php`, { id: productId });
      if(response.data.status){
        // Refresh products list
        const endpoint = (authData?.user?.role === 'admin' || authData?.user?.role === '2') ? 'adminproducts.php' : 'products.php';
        const refreshResponse = await fetch(`${API_URL}${endpoint}`);
        const refreshedData = await refreshResponse.json();
        setProducts(refreshedData);
        
        Swal.fire({
          title: "Success!",
          text: response.data.message,
          icon: "success"
        });
      } else {
        Swal.fire({
          title: "Error!",
          text: response.data.message,
          icon: "error"
        });
      }
    } catch (error) {
      Swal.fire({
        title: "Error!",
        text: "Failed to restore product",
        icon: "error"
      });
    }
  };

  const editProduct = async (productId) => {
    try {
      // First fetch the product data
      const response = await fetch(`${API_URL}getsingleproduct.php?id=${productId}`);
      const data = await response.json();
      
      if (!data.status) {
        Swal.fire({
          title: "Error!",
          text: data.message || "Failed to fetch product data",
          icon: "error"
        });
        return;
      }
      
      const product = data.product;
      
      // Show edit form in SweetAlert modal
      const { value: formValues } = await Swal.fire({
        title: 'Edit Product',
        html: `
          <div class="text-start">
            <div class="mb-3">
              <label class="form-label">Product Name</label>
              <input id="edit-name" class="form-control" value="${product.name}" placeholder="Product Name">
            </div>
            <div class="mb-3">
              <label class="form-label">Description</label>
              <textarea id="edit-description" class="form-control" rows="3" placeholder="Product Description">${product.description}</textarea>
            </div>
            <div class="row">
              <div class="col-md-6 mb-3">
                <label class="form-label">Price (৳)</label>
                <input id="edit-price" type="number" step="0.01" class="form-control" value="${product.price}" placeholder="0.00">
              </div>
              <div class="col-md-6 mb-3">
                <label class="form-label">Quantity</label>
                <input id="edit-quantity" type="number" class="form-control" value="${product.quantity}" placeholder="0">
              </div>
            </div>
            <div class="row">
              <div class="col-md-6 mb-3">
                <label class="form-label">Discount (%)</label>
                <input id="edit-discount" type="number" step="0.01" class="form-control" value="${product.discount || 0}" placeholder="0.00">
              </div>
              <div class="col-md-6 mb-3">
                <label class="form-label">SKU</label>
                <input id="edit-sku" class="form-control" value="${product.sku}" placeholder="Product SKU">
              </div>
            </div>
            <div class="mb-3">
              <label class="form-label">Hot Product</label>
              <select id="edit-hot" class="form-control">
                <option value="0" ${product.hot == 0 ? 'selected' : ''}>No</option>
                <option value="1" ${product.hot == 1 ? 'selected' : ''}>Yes</option>
              </select>
            </div>
          </div>
        `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: 'Update Product',
        cancelButtonText: 'Cancel',
        width: '600px',
        preConfirm: () => {
          const name = document.getElementById('edit-name').value;
          const description = document.getElementById('edit-description').value;
          const price = document.getElementById('edit-price').value;
          const quantity = document.getElementById('edit-quantity').value;
          const discount = document.getElementById('edit-discount').value;
          const sku = document.getElementById('edit-sku').value;
          const hot = document.getElementById('edit-hot').value;
          
          if (!name.trim()) {
            Swal.showValidationMessage('Product name is required');
            return false;
          }
          
          if (!price || price <= 0) {
            Swal.showValidationMessage('Valid price is required');
            return false;
          }
          
          return {
            name: name.trim(),
            description: description.trim(),
            price: parseFloat(price),
            quantity: parseInt(quantity) || 0,
            discount: parseFloat(discount) || 0,
            sku: sku.trim(),
            hot: parseInt(hot)
          };
        }
      });
      
      if (formValues) {
        // Submit the update
        const updateResponse = await axios.post(`${API_URL}editproduct.php`, {
          id: productId,
          ...formValues
        });
        
        if (updateResponse.data.status) {
          // Refresh products list
          const endpoint = (authData?.user?.role === 'admin' || authData?.user?.role === '2') ? 'adminproducts.php' : 'products.php';
          const refreshResponse = await fetch(`${API_URL}${endpoint}`);
          const refreshedData = await refreshResponse.json();
          setProducts(refreshedData);
          
          Swal.fire({
            title: "Success!",
            text: updateResponse.data.message,
            icon: "success"
          });
        } else {
          Swal.fire({
            title: "Error!",
            text: updateResponse.data.message,
            icon: "error"
          });
        }
      }
      
    } catch (error) {
      console.error('Edit error:', error);
      Swal.fire({
        title: "Error!",
        text: "Failed to edit product. Please try again.",
        icon: "error"
      });
    }
  };

  const performDelete = async (productId, deleteType) => {
    try {
      const response = await axios.post(`${API_URL}deleteproduct.php`, { 
        id: productId, 
        delete_type: deleteType 
      });
      
      console.log(response.data);
      
      // After successful deletion, refresh the products list to reflect changes
      if(response.data.status){
        // Refresh products list
        const endpoint = (authData?.user?.role === 'admin' || authData?.user?.role === '2') ? 'adminproducts.php' : 'products.php';
        const refreshResponse = await fetch(`${API_URL}${endpoint}`);
        const refreshedData = await refreshResponse.json();
        setProducts(refreshedData);
        
        // Show success message with appropriate icon
        Swal.fire({
          title: "Success!",
          text: response.data.message,
          icon: "success",
          html: response.data.warning ? `
            <p>${response.data.message}</p>
            <p class="text-warning"><strong>Warning:</strong> ${response.data.warning}</p>
          ` : response.data.message
        });
      } else {
        Swal.fire({
          title: "Error!",
          text: response.data.message,
          icon: "error"
        });
      }
    } catch (error) {
      console.error('Delete error:', error);
      Swal.fire({
        title: "Error!",
        text: "Failed to delete product. Please try again.",
        icon: "error"
      });
    }
  };

  const deleteProduct = (productId) => {
    try {
      // First ask for delete type
      Swal.fire({
        title: "Choose Delete Type",
        text: "How would you like to delete this product?",
        icon: "question",
        showCancelButton: true,
        showDenyButton: true,
        confirmButtonText: "Soft Delete (Hide)",
        denyButtonText: "Permanent Delete",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#ffc107",
        denyButtonColor: "#dc3545",
        cancelButtonColor: "#6c757d"
      }).then(async (result) => {
        if (result.isConfirmed) {
          // Soft delete
          performDelete(productId, "soft");
        } else if (result.isDenied) {
          // Permanent delete - show additional warning
          Swal.fire({
            title: "⚠️ PERMANENT DELETE WARNING!",
            html: `
              <p><strong>This will PERMANENTLY delete the product!</strong></p>
              <p>• Product will be completely removed from database</p>
              <p>• All related order history will be deleted</p>
              <p>• This action CANNOT be undone!</p>
              <p>Are you absolutely sure?</p>
            `,
            icon: "error",
            showCancelButton: true,
            confirmButtonText: "Yes, DELETE FOREVER!",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#dc3545",
            cancelButtonColor: "#6c757d"
          }).then(async (confirmResult) => {
            if (confirmResult.isConfirmed) {
              performDelete(productId, "hard");
            }
          });
        }
      });
      //

    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };

  const filteredProducts = selectedCategory
    ? products.filter((product) => product.category_name === selectedCategory)
    : products;
    return authData.status && (
        <div className="container" data-aos="fade-up">
          {authData.user.role == '2' && (
            <Link className="btn btn-outline-info" to="/add" data-aos="fade-right" data-aos-delay="200">
                                Add Product
                            </Link>
          )}
          
      <h2 className="my-4" data-aos="fade-down">Products - {selectedCategory || 'All Categories'}</h2>
      <div className="mb-3" data-aos="fade-up" data-aos-delay="300">
        <label htmlFor="category-filter" className="form-label">
          Filter by Category:
        </label>
        <select id="category-filter" className="form-select" value={selectedCategory} onChange={handleCategoryChange}>
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>
      <div className="row">
        {filteredProducts.map((product, index) => (
          <div className="col-md-4 mb-4" key={product.id} data-aos="fade-up" data-aos-delay={index * 100}>
            <div className={`card h-100 shadow-sm ${product.status === 'inactive' ? 'border-danger bg-light opacity-75' : ''}` } data-aos="zoom-in" data-aos-delay={index * 150}>
              {product.status === 'inactive' && (
                <div className="badge bg-danger position-absolute top-0 end-0 m-2">DELETED</div>
              )}
              <img src={`${product.images}`} className="card-img-top" alt={product.name} data-aos="fade-in" data-aos-delay={index * 200} />
              <div className="card-body d-flex flex-column">
                <h5 className={`card-title ${product.status === 'inactive' ? 'text-muted' : ''}` } data-aos="fade-up" data-aos-delay={index * 250}>{product.name}</h5>
                {product.status === 'inactive' && (
                  <small className="text-danger mb-2">This product has been deleted</small>
                )}
                <p className={`card-text flex-grow-1 ${product.status === 'inactive' ? 'text-muted' : ''}` } data-aos="fade-up" data-aos-delay={index * 300}>{product.description}</p>
                <p className={`card-text font-weight-bold ${product.status === 'inactive' ? 'text-muted' : ''}` } data-aos="fade-up" data-aos-delay={index * 350}>Price: ৳{product.price}</p>
                <div className="d-flex justify-content-between align-items-center mt-auto" data-aos="fade-up" data-aos-delay={index * 400}>
                  {product.status !== 'inactive' && (
                    <Link to={`/product/${product.id}`} className="btn btn-primary">
                      Details
                    </Link>
                  )}
                  {(authData?.user?.role === '2' || authData?.user?.role === 'admin') && (
                    <div className="btn-group">
                      {product.status === 'inactive' ? (
                        <button onClick={() => restoreProduct(product.id)} className="btn btn-success btn-sm">Restore</button>
                      ) : (
                        <button onClick={() => deleteProduct(product.id)} className="btn btn-danger btn-sm">Delete</button>
                      )}
                    </div>
                  )}
                  {product.status !== 'inactive' && (
                    <>
                      {(authData?.user?.role === '2' || authData?.user?.role === 'admin') ? (
                        <button onClick={() => editProduct(product.id)} className="btn btn-warning">Edit</button>
                      ) : (
                        <button onClick={() => addToCart(product)} className="btn btn-success">Add to Cart</button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
    )
}