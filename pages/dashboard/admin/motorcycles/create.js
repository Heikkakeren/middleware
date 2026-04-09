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
  FaFileImage
} from 'react-icons/fa';

export default function CreateMotorcyclePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    engineCC: '',
    price: '',
    description: '',
    image: '', // Bisa URL atau base64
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
    
    // Image validation (either URL or file)
    if (!formData.image) {
      newErrors.image = 'Please select an image or enter image URL';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    try {
      console.log('Submitting form with image:', formData.image?.substring(0, 50) + '...');
      
      const response = await fetch('/api/admin/motorcycles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Motorcycle created successfully!');
        router.push('/dashboard/admin/motorcycles');
      } else {
        setErrors({ submit: data.error || 'Failed to create motorcycle' });
      }
    } catch (error) {
      setErrors({ submit: 'Network error. Please try again.' });
      console.error('Error creating motorcycle:', error);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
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
            <h1 className="text-3xl font-bold text-gray-800">Add New Motorcycle</h1>
            <p className="text-gray-600 mt-2">Fill in the details below to add a new motorcycle</p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl shadow-lg p-6">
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
                  placeholder="e.g., CBR1000RR, MT-07, Street Glide"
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
                Motorcycle Image *
              </label>

              {/* Drag & Drop Area */}
              <div
                ref={dropZoneRef}
                className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all ${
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
                
                {!imagePreview ? (
                  <div className="space-y-4">
                    <div className="flex justify-center">
                      <div className={`p-4 rounded-full ${
                        isDragging ? 'bg-red-100' : 'bg-gray-100'
                      }`}>
                        {isDragging ? (
                          <FaCloudUploadAlt className="w-12 h-12 text-red-600" />
                        ) : (
                          <FaImage className="w-12 h-12 text-gray-400" />
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <p className="text-lg font-medium text-gray-700">
                        {isDragging ? 'Drop image here' : 'Drag & drop image here'}
                      </p>
                      <p className="text-gray-500 mt-1">or</p>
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
                          alt="Preview"
                          className="h-48 w-auto object-contain rounded-lg border shadow"
                        />
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-2 hover:bg-red-700 transition"
                          title="Remove image"
                        >
                          <FaTimes />
                        </button>
                      </div>
                    </div>
                    
                    <div className="text-center">
                      {selectedFile && (
                        <p className="text-sm text-gray-600">
                          Selected: <span className="font-medium">{selectedFile.name}</span>
                          <span className="ml-2 text-gray-500">
                            ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                          </span>
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={handleBrowseClick}
                        className="mt-2 inline-flex items-center gap-2 text-red-600 hover:text-red-800"
                      >
                        <FaFileImage />
                        Choose different image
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
              <div className="space-y-2">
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
                    onClick={() => setFormData(prev => ({ ...prev, image: '' }))}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                  >
                    Clear
                  </button>
                </div>
                
                {/* URL Preview */}
                {formData.image && formData.image.startsWith('http') && (
                  <div className="mt-3">
                    <p className="text-sm font-medium text-gray-700 mb-2">URL Preview:</p>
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
                <h4 className="font-medium text-blue-800 mb-2">📸 Image Upload Information</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• <strong>Local upload:</strong> Image will be saved to server as file</li>
                  <li>• <strong>URL method:</strong> Use existing image from internet</li>
                  <li>• <strong>Max file size:</strong> 2MB</li>
                  <li>• <strong>Supported formats:</strong> JPG, PNG, GIF, WebP</li>
                  <li>• <strong>Recommended:</strong> 1200x800px or similar aspect ratio</li>
                </ul>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex justify-end gap-4 pt-6 border-t">
              <button
                type="button"
                onClick={() => router.push('/dashboard/admin/motorcycles')}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg flex items-center transition disabled:opacity-50"
              >
                <FaSave className="mr-2" />
                {loading ? 'Creating...' : 'Create Motorcycle'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}