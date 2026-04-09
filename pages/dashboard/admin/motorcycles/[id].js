import { useState, useEffect, useRef, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { 
  FaArrowLeft, 
  FaSave, 
  FaUpload, 
  FaTimes, 
  FaImage,
  FaCloudUploadAlt,
  FaFileImage,
  FaTrash
} from 'react-icons/fa';

export default function EditMotorcyclePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { id } = router.query;
  
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [motorcycle, setMotorcycle] = useState(null);
  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    engineCC: '',
    price: '',
    description: '',
    image: '',
    stock: 0,
  });
  const [errors, setErrors] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  // Auth check
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/dashboard/login');
    } else if (session?.user?.role !== 'ADMIN') {
      router.push('/dashboard');
    }
  }, [session, status, router]);

  // Drag and drop handlers
  const handleDragEnter = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDragging(false);
    }
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, []);

  // Setup drag and drop
  useEffect(() => {
    const dropZone = dropZoneRef.current;
    if (dropZone) {
      dropZone.addEventListener('dragenter', handleDragEnter);
      dropZone.addEventListener('dragleave', handleDragLeave);
      dropZone.addEventListener('dragover', handleDragOver);
      dropZone.addEventListener('drop', handleDrop);
    }

    return () => {
      if (dropZone) {
        dropZone.removeEventListener('dragenter', handleDragEnter);
        dropZone.removeEventListener('dragleave', handleDragLeave);
        dropZone.removeEventListener('dragover', handleDragOver);
        dropZone.removeEventListener('drop', handleDrop);
      }
    };
  }, [handleDragEnter, handleDragLeave, handleDragOver, handleDrop]);

  // Fetch motorcycle data
  useEffect(() => {
    if (id && session?.user?.role === 'ADMIN') {
      fetchMotorcycleData();
    }
  }, [id, session]);

  const fetchMotorcycleData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/motorcycles/${id}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch motorcycle data');
      }
      
      const data = await response.json();
      setMotorcycle(data.motorcycle);
      
      // Set form data
      setFormData({
        brand: data.motorcycle.brand || '',
        model: data.motorcycle.model || '',
        year: data.motorcycle.year || new Date().getFullYear(),
        engineCC: data.motorcycle.engineCC || '',
        price: data.motorcycle.price || '',
        description: data.motorcycle.description || '',
        image: data.motorcycle.image || '',
        stock: data.motorcycle.stock || 0,
      });
      
      // If there's an existing image that's not base64, set preview
      if (data.motorcycle.image && !data.motorcycle.image.startsWith('data:image')) {
        setImagePreview(data.motorcycle.image);
      }
      
    } catch (error) {
      console.error('Error fetching motorcycle:', error);
      setErrors({ fetch: 'Failed to load motorcycle data' });
    } finally {
      setLoading(false);
    }
  };

  // Handle file selection
  const handleFileSelect = (file) => {
    if (!file) return;

    // Validasi file
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setErrors({ ...errors, image: 'Please select an image file (JPG, PNG, GIF, WebP)' });
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setErrors({ ...errors, image: 'File size should be less than 2MB' });
      return;
    }

    setSelectedFile(file);
    setErrors({ ...errors, image: '' });

    // Convert file to base64 untuk preview
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target.result;
      setImagePreview(base64);
      setFormData(prev => ({ ...prev, image: base64 }));
    };
    reader.readAsDataURL(file);
  };

  // Trigger file input
  const handleBrowseClick = () => {
    fileInputRef.current.click();
  };

  // Handle file input change
  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    handleFileSelect(file);
  };

  // Remove image
  const handleRemoveImage = () => {
    setSelectedFile(null);
    setImagePreview('');
    setFormData(prev => ({ ...prev, image: '' }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Handle URL change
  const handleUrlChange = (e) => {
    const url = e.target.value;
    setFormData(prev => ({ ...prev, image: url }));
    if (selectedFile) {
      handleRemoveImage();
    } else {
      setImagePreview(url);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'year' || name === 'engineCC' || name === 'price' || name === 'stock' 
        ? parseInt(value) || 0 
        : value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.brand.trim()) newErrors.brand = 'Brand is required';
    if (!formData.model.trim()) newErrors.model = 'Model is required';
    if (!formData.year || formData.year < 1900 || formData.year > new Date().getFullYear() + 1) {
      newErrors.year = 'Please enter a valid year';
    }
    if (!formData.engineCC || formData.engineCC <= 0) {
      newErrors.engineCC = 'Engine CC must be greater than 0';
    }
    if (!formData.price || formData.price <= 0) {
      newErrors.price = 'Price must be greater than 0';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setSaving(true);
    try {
      console.log('Updating motorcycle with image:', formData.image?.substring(0, 50) + '...');
      
      const response = await fetch(`/api/admin/motorcycles/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Motorcycle updated successfully!');
        router.push('/dashboard/admin/motorcycles');
      } else {
        setErrors({ submit: data.error || 'Failed to update motorcycle' });
      }
    } catch (error) {
      setErrors({ submit: 'Network error. Please try again.' });
      console.error('Error updating motorcycle:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${motorcycle.brand} ${motorcycle.model}? This action cannot be undone.`)) {
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`/api/admin/motorcycles/${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (response.ok) {
        alert('Motorcycle deleted successfully!');
        router.push('/dashboard/admin/motorcycles');
      } else {
        alert(data.error || 'Failed to delete motorcycle');
      }
    } catch (error) {
      console.error('Error deleting motorcycle:', error);
      alert('Error deleting motorcycle. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (!motorcycle && !loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Motorcycle Not Found</h1>
          <button
            onClick={() => router.push('/dashboard/admin/motorcycles')}
            className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg"
          >
            Back to Motorcycles
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-gradient-to-r from-gray-900 to-black text-white shadow-lg">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold">Motor<span className="text-red-500">Admin</span></span>
              </div>
              <div className="hidden md:flex space-x-6">
                <a href="/dashboard/admin" className="hover:text-red-400">Dashboard</a>
                <a href="/dashboard/admin/motorcycles" className="text-red-400 font-semibold">Motor</a>
                <a href="/dashboard/admin/users" className="hover:text-red-400">Users</a>
                <a href="/dashboard/admin/orders" className="hover:text-red-400">Orders</a>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm">{session?.user?.email}</span>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-6 py-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <button
              onClick={() => router.back()}
              className="flex items-center text-gray-600 hover:text-gray-900 mb-2"
            >
              <FaArrowLeft className="mr-2" />
              Back
            </button>
            <h1 className="text-3xl font-bold text-gray-800">
              Edit {motorcycle.brand} {motorcycle.model}
            </h1>
            <p className="text-gray-600 mt-2">Update the motorcycle details below</p>
            <div className="flex items-center mt-2 text-sm text-gray-500">
              <span className="mr-4">ID: {motorcycle.id.substring(0, 8)}...</span>
              <span>Created: {new Date(motorcycle.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
          <button
            onClick={handleDelete}
            className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg flex items-center gap-2"
          >
            <FaTrash />
            Delete
          </button>
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          {errors.fetch && (
            <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg mb-6">
              {errors.fetch}
            </div>
          )}

          {errors.submit && (
            <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg mb-6">
              {errors.submit}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Brand */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Brand *
                </label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                    errors.brand ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., Honda, Yamaha, Harley-Davidson"
                />
                {errors.brand && (
                  <p className="text-sm text-red-600">{errors.brand}</p>
                )}
              </div>

              {/* Model */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Model *
                </label>
                <input
                  type="text"
                  name="model"
                  value={formData.model}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                    errors.model ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., CBR1000RR-R, MT-07, Street Glide"
                />
                {errors.model && (
                  <p className="text-sm text-red-600">{errors.model}</p>
                )}
              </div>

              {/* Year */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Year *
                </label>
                <input
                  type="number"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  min="1900"
                  max={new Date().getFullYear() + 1}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                    errors.year ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.year && (
                  <p className="text-sm text-red-600">{errors.year}</p>
                )}
              </div>

              {/* Engine CC */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Engine Capacity (CC) *
                </label>
                <input
                  type="number"
                  name="engineCC"
                  value={formData.engineCC}
                  onChange={handleChange}
                  min="50"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                    errors.engineCC ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., 1000"
                />
                {errors.engineCC && (
                  <p className="text-sm text-red-600">{errors.engineCC}</p>
                )}
              </div>

              {/* Price */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Price (IDR) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  min="0"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                    errors.price ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., 250000000"
                />
                {errors.price && (
                  <p className="text-sm text-red-600">{errors.price}</p>
                )}
                {formData.price > 0 && (
                  <p className="text-sm text-gray-500">
                    Rp {formData.price.toLocaleString('id-ID')}
                  </p>
                )}
              </div>

              {/* Stock */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Stock Quantity
                </label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  min="0"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500">
                  Current stock: {motorcycle.stock} units
                </p>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="Enter detailed description about the motorcycle..."
              />
            </div>

            {/* Image Section - UPDATED with Drag & Drop */}
            <div className="space-y-6">
              <label className="block text-sm font-medium text-gray-700">
                Motorcycle Image
              </label>

              {/* Current Image Preview */}
              {motorcycle.image && !selectedFile && !formData.image.startsWith('data:image') && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Current Image:</p>
                  <div className="relative inline-block">
                    <img
                      src={motorcycle.image}
                      alt="Current"
                      className="h-48 w-auto object-contain rounded-lg border shadow"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                    <div className="text-xs text-gray-500 mt-1">
                      Current image from: {motorcycle.image.startsWith('/uploads/') ? 'Server' : 'URL'}
                    </div>
                  </div>
                </div>
              )}

              {/* Drag & Drop Area */}
              <div
                ref={dropZoneRef}
                className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all ${
                  isDragging 
                    ? 'border-red-500 bg-red-50' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileInputChange}
                />
                
                {!imagePreview && !selectedFile ? (
                  <div className="space-y-4">
                    <div className="flex justify-center">
                      <div className={`p-4 rounded-full ${
                        isDragging ? 'bg-red-100' : 'bg-gray-100'
                      }`}>
                        {isDragging ? (
                          <FaCloudUploadAlt className="w-10 h-10 text-red-600" />
                        ) : (
                          <FaImage className="w-10 h-10 text-gray-400" />
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <p className="text-lg font-medium text-gray-700">
                        {isDragging ? 'Drop new image here' : 'Drag & drop new image'}
                      </p>
                      <p className="text-gray-500 mt-1">to replace current image</p>
                    </div>
                    
                    <button
                      type="button"
                      onClick={handleBrowseClick}
                      className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg transition"
                    >
                      <FaUpload />
                      Browse from Computer
                    </button>
                    
                    <p className="text-sm text-gray-500 mt-2">
                      Supports JPG, PNG, GIF, WebP • Max 2MB
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex justify-center">
                      <div className="relative">
                        <img
                          src={imagePreview}
                          alt="New Preview"
                          className="h-48 w-auto object-contain rounded-lg border shadow"
                        />
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-2 hover:bg-red-700 transition"
                          title="Remove new image"
                        >
                          <FaTimes />
                        </button>
                      </div>
                    </div>
                    
                    <div className="text-center">
                      {selectedFile && (
                        <p className="text-sm text-gray-600">
                          New image: <span className="font-medium">{selectedFile.name}</span>
                          <span className="ml-2 text-gray-500">
                            ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                          </span>
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={handleBrowseClick}
                        className="mt-2 inline-flex items-center gap-2 text-red-600 hover:text-red-800"
                      >Choose Different Image
                        <FaFileImage />
                        Choose Different Image kaa
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Error message */}
              {errors.image && (
                <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg">
                  {errors.image}
                </div>
              )}

              {/* Divider: OR */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-3 bg-white text-gray-500">OR</span>
                </div>
              </div>

              {/* URL Input (Alternative) */}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                  Use Image URL Instead:
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    name="image"
                    value={formData.image.startsWith('http') ? formData.image : ''}
                    onChange={handleUrlChange}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    placeholder="https://example.com/motorcycle-image.jpg"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setFormData(prev => ({ ...prev, image: '' }));
                      setImagePreview('');
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                  >
                    Clear
                  </button>
                </div>
                
                {/* URL Preview */}
                {formData.image && formData.image.startsWith('http') && (
                  <div className="mt-2">
                    <p className="text-sm font-medium text-gray-700 mb-2">New URL Preview:</p>
                    <img
                      src={formData.image}
                      alt="URL preview"
                      className="h-32 w-auto object-contain rounded-lg border"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        setErrors({ ...errors, image: 'Failed to load image from URL' });
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Help Text */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-800 mb-2">📸 Image Update Information</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Leave image field empty to keep current image</li>
                  <li>• Upload new image to replace current one</li>
                  <li>• Max file size: 2MB</li>
                  <li>• Supported formats: JPG, PNG, GIF, WebP</li>
                  <li>• Old image file will be automatically deleted</li>
                </ul>
              </div>
            </div>

            {/* Current Data Info */}
            <div className="bg-gray-50 p-4 rounded-lg border">
              <h3 className="font-medium text-gray-700 mb-3">Current Information</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Brand</p>
                  <p className="font-medium">{motorcycle.brand}</p>
                </div>
                <div>
                  <p className="text-gray-500">Model</p>
                  <p className="font-medium">{motorcycle.model}</p>
                </div>
                <div>
                  <p className="text-gray-500">Year</p>
                  <p className="font-medium">{motorcycle.year}</p>
                </div>
                <div>
                  <p className="text-gray-500">Engine CC</p>
                  <p className="font-medium">{motorcycle.engineCC}cc</p>
                </div>
                <div>
                  <p className="text-gray-500">Price</p>
                  <p className="font-medium">Rp {motorcycle.price.toLocaleString('id-ID')}</p>
                </div>
                <div>
                  <p className="text-gray-500">Stock</p>
                  <p className={`font-medium ${
                    motorcycle.stock > 10 ? 'text-green-600' :
                    motorcycle.stock > 0 ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {motorcycle.stock} units
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">Created</p>
                  <p className="font-medium">{new Date(motorcycle.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-gray-500">Last Updated</p>
                  <p className="font-medium">{new Date(motorcycle.updatedAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex justify-between pt-6 border-t">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => router.push('/dashboard/admin/motorcycles')}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    fetchMotorcycleData();
                    setSelectedFile(null);
                    setImagePreview(motorcycle.image);
                  }}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                  disabled={saving}
                >
                  Reset Changes
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-6 py-2 border border-red-500 text-red-600 rounded-lg hover:bg-red-50 transition flex items-center gap-2"
                  disabled={saving}
                >
                  <FaTrash />
                  Delete Motorcycle
                </button>
              </div>
              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg flex items-center transition disabled:opacity-50"
                >
                  <FaSave className="mr-2" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}