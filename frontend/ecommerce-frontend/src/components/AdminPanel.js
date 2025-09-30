import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('customers');
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(''); // 'create', 'edit'
  const [selectedItem, setSelectedItem] = useState(null);
  const [formData, setFormData] = useState({});
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    if (activeTab === 'customers') {
      fetchCustomers();
    } else {
      fetchProducts();
    }
  }, [activeTab, currentPage, searchTerm, perPage]);

  const getAuthHeaders = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`
    }
  });

  // Customer functions
  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `http://localhost:8000/api/admin/customers?page=${currentPage}&per_page=${perPage}&search=${searchTerm}`,
        getAuthHeaders()
      );
      
      if (response.data.success) {
        setCustomers(response.data.customers.data);
        setTotalPages(response.data.customers.last_page);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  // Product functions
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `http://localhost:8000/api/admin/products?page=${currentPage}&per_page=${perPage}&search=${searchTerm}`,
        getAuthHeaders()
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

  // Modal functions
  const openCreateModal = () => {
    setModalType('create');
    setSelectedItem(null);
    setFormData(activeTab === 'customers' ? {
      name: '', email: '', contact_number: '', home_address: '', password: ''
    } : {
      name: '', sku: '', price: '', quantity: '', description: '', is_active: true
    });
    setFormErrors({});
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setModalType('edit');
    setSelectedItem(item);
    setFormData(activeTab === 'customers' ? {
      name: item.name,
      email: item.email,
      contact_number: item.contact_number,
      home_address: item.home_address,
      password: ''
    } : {
      name: item.name,
      sku: item.sku,
      price: item.price,
      quantity: item.quantity,
      description: item.description || '',
      is_active: item.is_active
    });
    setFormErrors({});
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedItem(null);
    setFormData({});
    setFormErrors({});
  };

  // CRUD operations
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFormErrors({});

    try {
      let response;
      const endpoint = activeTab === 'customers' ? 'customers' : 'products';
      
      if (modalType === 'create') {
        response = await axios.post(
          `http://localhost:8000/api/admin/${endpoint}`,
          formData,
          getAuthHeaders()
        );
      } else {
        response = await axios.put(
          `http://localhost:8000/api/admin/${endpoint}/${selectedItem.id}`,
          formData,
          getAuthHeaders()
        );
      }

      if (response.data.success) {
        closeModal();
        if (activeTab === 'customers') {
          fetchCustomers();
        } else {
          fetchProducts();
        }
        alert(response.data.message);
      }
    } catch (error) {
      if (error.response && error.response.data.errors) {
        setFormErrors(error.response.data.errors);
      } else {
        alert('An error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) {
      return;
    }

    try {
      const endpoint = activeTab === 'customers' ? 'customers' : 'products';
      const response = await axios.delete(
        `http://localhost:8000/api/admin/${endpoint}/${id}`,
        getAuthHeaders()
      );

      if (response.data.success) {
        if (activeTab === 'customers') {
          fetchCustomers();
        } else {
          fetchProducts();
        }
        alert(response.data.message);
      }
    } catch (error) {
      alert('Failed to delete item');
    }
  };

  // Pagination
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handlePerPageChange = (e) => {
    setPerPage(parseInt(e.target.value));
    setCurrentPage(1);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setCurrentPage(1);
    setSearchTerm('');
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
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

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h4>Admin Management Panel</h4>
              
              {/* Tab Navigation */}
              <ul className="nav nav-tabs mt-3">
                <li className="nav-item">
                  <button 
                    className={`nav-link ${activeTab === 'customers' ? 'active' : ''}`}
                    onClick={() => handleTabChange('customers')}
                  >
                    Customer Management
                  </button>
                </li>
                <li className="nav-item">
                  <button 
                    className={`nav-link ${activeTab === 'products' ? 'active' : ''}`}
                    onClick={() => handleTabChange('products')}
                  >
                    Product Management
                  </button>
                </li>
              </ul>
            </div>
            
            <div className="card-body">
              {/* Search and Controls */}
              <div className="row mb-3">
                <div className="col-md-4">
                  <input
                    type="text"
                    className="form-control"
                    placeholder={`Search ${activeTab}...`}
                    value={searchTerm}
                    onChange={handleSearch}
                  />
                </div>
                <div className="col-md-2">
                  <select 
                    className="form-select"
                    value={perPage}
                    onChange={handlePerPageChange}
                  >
                    <option value={5}>5 per page</option>
                    <option value={10}>10 per page</option>
                    <option value={25}>25 per page</option>
                    <option value={50}>50 per page</option>
                  </select>
                </div>
                <div className="col-md-6 text-end">
                  <button 
                    className="btn btn-success"
                    onClick={openCreateModal}
                  >
                    Add New {activeTab === 'customers' ? 'Customer' : 'Product'}
                  </button>
                </div>
              </div>

              {/* Loading Spinner */}
              {loading && (
                <div className="text-center">
                  <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              )}

              {/* Customers Table */}
              {activeTab === 'customers' && !loading && (
                <div className="table-responsive">
                  <table className="table table-striped">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Contact</th>
                        <th>Address</th>
                        <th>Joined</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customers.map(customer => (
                        <tr key={customer.id}>
                          <td>{customer.id}</td>
                          <td>{customer.name}</td>
                          <td>{customer.email}</td>
                          <td>{customer.contact_number}</td>
                          <td>{customer.home_address.substring(0, 50)}...</td>
                          <td>{new Date(customer.created_at).toLocaleDateString()}</td>
                          <td>
                            <button 
                              className="btn btn-sm btn-primary me-2"
                              onClick={() => openEditModal(customer)}
                            >
                              Edit
                            </button>
                            <button 
                              className="btn btn-sm btn-danger"
                              onClick={() => handleDelete(customer.id)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Products Table */}
              {activeTab === 'products' && !loading && (
                <div className="table-responsive">
                  <table className="table table-striped">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>SKU</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Status</th>
                        <th>Created</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map(product => (
                        <tr key={product.id}>
                          <td>{product.id}</td>
                          <td>{product.name}</td>
                          <td>{product.sku}</td>
                          <td>Rs. {product.price}</td>
                          <td>{product.quantity}</td>
                          <td>
                            <span className={`badge ${product.is_active ? 'bg-success' : 'bg-danger'}`}>
                              {product.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td>{new Date(product.created_at).toLocaleDateString()}</td>
                          <td>
                            <button 
                              className="btn btn-sm btn-primary me-2"
                              onClick={() => openEditModal(product)}
                            >
                              Edit
                            </button>
                            <button 
                              className="btn btn-sm btn-danger"
                              onClick={() => handleDelete(product.id)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination */}
              {!loading && totalPages > 1 && (
                <div className="d-flex justify-content-center mt-3">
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

      {/* Modal for Create/Edit */}
      {showModal && (
        <div className="modal show d-block" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {modalType === 'create' ? 'Add New' : 'Edit'} {activeTab === 'customers' ? 'Customer' : 'Product'}
                </h5>
                <button type="button" className="btn-close" onClick={closeModal}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  {activeTab === 'customers' ? (
                    <div className="row">
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label className="form-label">Name</label>
                          <input
                            type="text"
                            className={`form-control ${formErrors.name ? 'is-invalid' : ''}`}
                            name="name"
                            value={formData.name || ''}
                            onChange={handleInputChange}
                            required
                          />
                          {formErrors.name && (
                            <div className="invalid-feedback">{formErrors.name[0]}</div>
                          )}
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label className="form-label">Email</label>
                          <input
                            type="email"
                            className={`form-control ${formErrors.email ? 'is-invalid' : ''}`}
                            name="email"
                            value={formData.email || ''}
                            onChange={handleInputChange}
                            required
                          />
                          {formErrors.email && (
                            <div className="invalid-feedback">{formErrors.email[0]}</div>
                          )}
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label className="form-label">Contact Number</label>
                          <input
                            type="text"
                            className={`form-control ${formErrors.contact_number ? 'is-invalid' : ''}`}
                            name="contact_number"
                            value={formData.contact_number || ''}
                            onChange={handleInputChange}
                            required
                          />
                          {formErrors.contact_number && (
                            <div className="invalid-feedback">{formErrors.contact_number[0]}</div>
                          )}
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label className="form-label">Password {modalType === 'edit' && '(leave blank to keep current)'}</label>
                          <input
                            type="password"
                            className={`form-control ${formErrors.password ? 'is-invalid' : ''}`}
                            name="password"
                            value={formData.password || ''}
                            onChange={handleInputChange}
                            required={modalType === 'create'}
                          />
                          {formErrors.password && (
                            <div className="invalid-feedback">{formErrors.password[0]}</div>
                          )}
                        </div>
                      </div>
                      <div className="col-12">
                        <div className="mb-3">
                          <label className="form-label">Home Address</label>
                          <textarea
                            className={`form-control ${formErrors.home_address ? 'is-invalid' : ''}`}
                            name="home_address"
                            value={formData.home_address || ''}
                            onChange={handleInputChange}
                            rows="3"
                            required
                          ></textarea>
                          {formErrors.home_address && (
                            <div className="invalid-feedback">{formErrors.home_address[0]}</div>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="row">
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label className="form-label">Product Name</label>
                          <input
                            type="text"
                            className={`form-control ${formErrors.name ? 'is-invalid' : ''}`}
                            name="name"
                            value={formData.name || ''}
                            onChange={handleInputChange}
                            required
                          />
                          {formErrors.name && (
                            <div className="invalid-feedback">{formErrors.name[0]}</div>
                          )}
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label className="form-label">SKU</label>
                          <input
                            type="text"
                            className={`form-control ${formErrors.sku ? 'is-invalid' : ''}`}
                            name="sku"
                            value={formData.sku || ''}
                            onChange={handleInputChange}
                            required
                          />
                          {formErrors.sku && (
                            <div className="invalid-feedback">{formErrors.sku[0]}</div>
                          )}
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label className="form-label">Price</label>
                          <input
                            type="number"
                            step="0.01"
                            className={`form-control ${formErrors.price ? 'is-invalid' : ''}`}
                            name="price"
                            value={formData.price || ''}
                            onChange={handleInputChange}
                            required
                          />
                          {formErrors.price && (
                            <div className="invalid-feedback">{formErrors.price[0]}</div>
                          )}
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label className="form-label">Quantity</label>
                          <input
                            type="number"
                            className={`form-control ${formErrors.quantity ? 'is-invalid' : ''}`}
                            name="quantity"
                            value={formData.quantity || ''}
                            onChange={handleInputChange}
                            required
                          />
                          {formErrors.quantity && (
                            <div className="invalid-feedback">{formErrors.quantity[0]}</div>
                          )}
                        </div>
                      </div>
                      <div className="col-12">
                        <div className="mb-3">
                          <label className="form-label">Description</label>
                          <textarea
                            className="form-control"
                            name="description"
                            value={formData.description || ''}
                            onChange={handleInputChange}
                            rows="3"
                          ></textarea>
                        </div>
                      </div>
                      <div className="col-12">
                        <div className="form-check">
                          <input
                            type="checkbox"
                            className="form-check-input"
                            name="is_active"
                            checked={formData.is_active || false}
                            onChange={handleInputChange}
                          />
                          <label className="form-check-label">Active Product</label>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={closeModal}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;