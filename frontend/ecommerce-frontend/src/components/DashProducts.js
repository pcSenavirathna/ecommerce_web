import React, { useState, useEffect } from 'react';
import axios from 'axios';

const DashProduct = ({ onLogout }) => {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [perPage, setPerPage] = useState(12);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [sessionTimeLeft, setSessionTimeLeft] = useState('');

  useEffect(() => {
    fetchUserData();
    fetchProducts();
    
    // Update session timer every minute
    const sessionTimer = setInterval(updateSessionTimer, 60000);
    updateSessionTimer(); // Initial call
    
    return () => clearInterval(sessionTimer);
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [currentPage, searchTerm, sortBy, sortOrder, perPage]);

  const updateSessionTimer = () => {
    const loginTime = localStorage.getItem('loginTime');
    if (loginTime) {
      const currentTime = Date.now();
      const elapsedTime = currentTime - parseInt(loginTime);
      const remainingTime = (3 * 60 * 60 * 1000) - elapsedTime; // 3 hours - elapsed time
      
      if (remainingTime > 0) {
        const hours = Math.floor(remainingTime / (1000 * 60 * 60));
        const minutes = Math.floor((remainingTime % (1000 * 60 * 60)) / (1000 * 60));
        setSessionTimeLeft(`${hours}h ${minutes}m`);
      } else {
        setSessionTimeLeft('Session expired');
      }
    }
  };

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8000/api/user', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (response.data.success) {
        setUser(response.data.user);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      if (error.response && error.response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('loginTime');
        window.location.href = '/login';
      }
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `http://localhost:8000/api/products?page=${currentPage}&per_page=${perPage}&search=${searchTerm}&sort_by=${sortBy}&sort_order=${sortOrder}`
      );
      
      if (response.data.success) {
        setProducts(response.data.products.data);
        setTotalPages(response.data.products.last_page);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleSortChange = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const openProductModal = async (productId) => {
    try {
      const response = await axios.get(`http://localhost:8000/api/products/${productId}`);
      if (response.data.success) {
        setSelectedProduct(response.data.product);
        setShowProductModal(true);
      }
    } catch (error) {
      console.error('Error fetching product details:', error);
    }
  };

  const closeProductModal = () => {
    setShowProductModal(false);
    setSelectedProduct(null);
  };

  const handleManualLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      onLogout();
    }
  };

  const renderPagination = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(
        <button
          key={i}
          className={`btn ${currentPage === i ? 'btn-primary' : 'btn-outline-primary'} btn-sm mx-1`}
          onClick={() => handlePageChange(i)}
        >
          {i}
        </button>
      );
    }
    return pages;
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const getRoleBadgeClass = (role) => {
    return role === 'admin' ? 'badge bg-danger' : 'badge bg-primary';
  };

  if (loading && products.length === 0) {
    return (
      <div className="text-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading products...</p>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      {/* Header */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <div className="d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center">
                  <h4 className="mb-0 me-3">
                    Welcome to Our Store
                    {user && (
                      <span className={getRoleBadgeClass(user.role)} style={{marginLeft: '10px'}}>
                        {user.role?.toUpperCase()}
                      </span>
                    )}
                  </h4>
                  {user && (
                    <span className="text-muted">
                      Hello, <strong>{user.name}</strong>!
                    </span>
                  )}
                </div>
                
                {/* <div className="d-flex align-items-center">
                  <small className="text-muted me-3">
                    Session: <strong>{sessionTimeLeft}</strong>
                  </small>
                  <div className="btn-group">
                    <a href="/dashboard" className="btn btn-outline-secondary btn-sm me-2">
                      Dashboard
                    </a>
                    <button 
                      className="btn btn-outline-danger btn-sm"
                      onClick={handleManualLogout}
                    >
                      Logout
                    </button>
                  </div>
                </div> */}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Products Section */}
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Our Products</h5>
                <div className="d-flex align-items-center">
                  <span className="text-muted me-2">
                    Showing {products.length} products
                  </span>
                </div>
              </div>
            </div>
            
            <div className="card-body">
              {/* Search and Filter Controls */}
              <div className="row mb-4">
                <div className="col-md-4">
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search products..."
                      value={searchTerm}
                      onChange={handleSearch}
                    />
                    <span className="input-group-text">
                      <i className="fa fa-search"></i>
                    </span>
                  </div>
                </div>
                <div className="col-md-3">
                  <select 
                    className="form-select"
                    value={`${sortBy}-${sortOrder}`}
                    onChange={(e) => {
                      const [field, order] = e.target.value.split('-');
                      setSortBy(field);
                      setSortOrder(order);
                      setCurrentPage(1);
                    }}
                  >
                    <option value="created_at-desc">Newest First</option>
                    <option value="created_at-asc">Oldest First</option>
                    <option value="name-asc">Name A-Z</option>
                    <option value="name-desc">Name Z-A</option>
                    <option value="price-asc">Price Low to High</option>
                    <option value="price-desc">Price High to Low</option>
                  </select>
                </div>
                <div className="col-md-2">
                  <select 
                    className="form-select"
                    value={perPage}
                    onChange={(e) => {
                      setPerPage(parseInt(e.target.value));
                      setCurrentPage(1);
                    }}
                  >
                    <option value={8}>8 per page</option>
                    <option value={12}>12 per page</option>
                    <option value={24}>24 per page</option>
                    <option value={48}>48 per page</option>
                  </select>
                </div>
                <div className="col-md-3 text-end">
                  {user?.role === 'admin' && (
                    <a href="/dashboard" className="btn btn-danger btn-sm">
                      <i className="fa fa-cog me-1"></i>
                      Admin Panel
                    </a>
                  )}
                </div>
              </div>

              {/* Loading Spinner */}
              {loading && (
                <div className="text-center py-3">
                  <div className="spinner-border spinner-border-sm" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <span className="ms-2">Loading products...</span>
                </div>
              )}

              {/* Product Cards */}
              {!loading && products.length > 0 && (
                <div className="row">
                  {products.map(product => (
                    <div key={product.id} className="col-lg-3 col-md-4 col-sm-6 mb-4">
                      <div className="card h-100 product-card">
                        <div className="card-img-container">
                          {product.image ? (
                            <img 
                              src={product.image} 
                              className="card-img-top product-image" 
                              alt={product.name}
                              style={{height: '200px', objectFit: 'cover'}}
                            />
                          ) : (
                            <div 
                              className="card-img-top d-flex align-items-center justify-content-center bg-light"
                              style={{height: '200px'}}
                            >
                              <i className="fa fa-image fa-3x text-muted"></i>
                            </div>
                          )}
                          <div className="card-img-overlay d-flex align-items-start justify-content-end p-2">
                            <span className={`badge ${product.quantity > 0 ? 'bg-success' : 'bg-danger'}`}>
                              {product.quantity > 0 ? 'In Stock' : 'Out of Stock'}
                            </span>
                          </div>
                        </div>
                        
                        <div className="card-body d-flex flex-column">
                          <h6 className="card-title">{product.name}</h6>
                          <p className="card-text text-muted small mb-2">
                            SKU: {product.sku}
                          </p>
                          {product.description && (
                            <p className="card-text small text-muted flex-grow-1">
                              {product.description.length > 80 
                                ? `${product.description.substring(0, 80)}...` 
                                : product.description}
                            </p>
                          )}
                          
                          <div className="mt-auto">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                              <span className="h5 mb-0 text-primary">{formatPrice(product.price)}</span>
                              <small className="text-muted">Qty: {product.quantity}</small>
                            </div>
                            
                            <div className="d-grid gap-2">
                              <button 
                                className="btn btn-outline-primary btn-sm"
                                onClick={() => openProductModal(product.id)}
                              >
                                <i className="fa fa-eye me-1"></i>
                                View Details
                              </button>
                              <button 
                                className={`btn btn-sm ${product.quantity > 0 ? 'btn-success' : 'btn-secondary'}`}
                                disabled={product.quantity === 0}
                              >
                                <i className={`fa ${product.quantity > 0 ? 'fa-shopping-cart' : 'fa-times'} me-1`}></i>
                                {product.quantity > 0 ? 'Add to Cart' : 'Out of Stock'}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* No Products Message */}
              {!loading && products.length === 0 && (
                <div className="text-center py-5">
                  <i className="fa fa-box-open fa-3x text-muted mb-3"></i>
                  <h5 className="text-muted">No products found</h5>
                  <p className="text-muted">
                    {searchTerm ? 'Try adjusting your search terms' : 'No products available at the moment'}
                  </p>
                </div>
              )}

              {/* Pagination */}
              {!loading && totalPages > 1 && (
                <div className="d-flex justify-content-center mt-4">
                  <nav>
                    <div className="pagination-wrapper">
                      <button 
                        className="btn btn-outline-primary btn-sm mx-1"
                        onClick={() => handlePageChange(1)}
                        disabled={currentPage === 1}
                      >
                        First
                      </button>
                      <button 
                        className="btn btn-outline-primary btn-sm mx-1"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                      >
                        Previous
                      </button>
                      {renderPagination()}
                      <button 
                        className="btn btn-outline-primary btn-sm mx-1"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                      >
                        Next
                      </button>
                      <button 
                        className="btn btn-outline-primary btn-sm mx-1"
                        onClick={() => handlePageChange(totalPages)}
                        disabled={currentPage === totalPages}
                      >
                        Last
                      </button>
                    </div>
                  </nav>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Product Detail Modal */}
      {showProductModal && selectedProduct && (
        <div className="modal show d-block" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{selectedProduct.name}</h5>
                <button type="button" className="btn-close" onClick={closeProductModal}></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6">
                    {selectedProduct.image ? (
                      <img 
                        src={selectedProduct.image} 
                        className="img-fluid rounded" 
                        alt={selectedProduct.name}
                      />
                    ) : (
                      <div 
                        className="d-flex align-items-center justify-content-center bg-light rounded"
                        style={{height: '300px'}}
                      >
                        <i className="fa fa-image fa-5x text-muted"></i>
                      </div>
                    )}
                  </div>
                  <div className="col-md-6">
                    <h4 className="text-primary">{formatPrice(selectedProduct.price)}</h4>
                    <p><strong>SKU:</strong> {selectedProduct.sku}</p>
                    <p><strong>Available Quantity:</strong> 
                      <span className={`ms-2 badge ${selectedProduct.quantity > 0 ? 'bg-success' : 'bg-danger'}`}>
                        {selectedProduct.quantity}
                      </span>
                    </p>
                    <p><strong>Status:</strong> 
                      <span className={`ms-2 badge ${selectedProduct.is_active ? 'bg-success' : 'bg-warning'}`}>
                        {selectedProduct.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </p>
                    
                    {selectedProduct.description && (
                      <div className="mt-3">
                        <h6>Description:</h6>
                        <p className="text-muted">{selectedProduct.description}</p>
                      </div>
                    )}

                    <div className="mt-4">
                      <button 
                        className={`btn ${selectedProduct.quantity > 0 ? 'btn-success' : 'btn-secondary'} me-2`}
                        disabled={selectedProduct.quantity === 0}
                      >
                        <i className="fa fa-shopping-cart me-1"></i>
                        {selectedProduct.quantity > 0 ? 'Add to Cart' : 'Out of Stock'}
                      </button>
                      <button className="btn btn-outline-secondary">
                        <i className="fa fa-heart me-1"></i>
                        Add to Wishlist
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeProductModal}>
                  <i className="fa fa-times me-1"></i>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashProduct;