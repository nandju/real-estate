'use client';

import { useState, useRef } from 'react';

export default function ImageUpload({ images = [], onImagesChange, maxImages = 10, onUpload }) {
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleFiles = (files) => {
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    const validFiles = fileArray.filter(file => {
      const isValidType = file.type.startsWith('image/');
      const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB limit
      return isValidType && isValidSize;
    });

    if (validFiles.length !== fileArray.length) {
      alert('Some files were skipped. Only image files under 5MB are allowed.');
    }

    if (images.length + validFiles.length > maxImages) {
      alert(`Maximum ${maxImages} images allowed.`);
      return;
    }

    // Process files to create preview objects
    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const newImage = {
          id: Date.now() + Math.random(),
          file, // Store the actual file for later upload
          preview: e.target.result,
          name: file.name,
          isUploaded: false // Flag to track upload status
        };
        const updatedImages = [...images, newImage];
        onImagesChange(updatedImages);
      };
      reader.readAsDataURL(file);
    });
  };

  // Function to upload all pending images to Cloudinary
  const uploadImages = async () => {
    const pendingImages = images.filter(img => !img.isUploaded && img.file);
    
    if (pendingImages.length === 0) {
      return images.filter(img => img.isUploaded); // Return already uploaded images
    }

    setUploading(true);
    
    try {
      const formData = new FormData();
      pendingImages.forEach(img => {
        formData.append('images', img.file);
      });

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const result = await response.json();
      
      // Update images with Cloudinary URLs
      const uploadedImages = result.images.map((img, index) => ({
        id: pendingImages[index].id,
        url: img.url,
        publicId: img.publicId,
        preview: img.url,
        name: pendingImages[index].name,
        width: img.width,
        height: img.height,
        isUploaded: true
      }));

      // Combine already uploaded images with newly uploaded ones
      const allUploadedImages = [
        ...images.filter(img => img.isUploaded),
        ...uploadedImages
      ];

      onImagesChange(allUploadedImages);
      return allUploadedImages;
      
    } catch (error) {
      console.error('Upload error:', error);
      throw new Error('Failed to upload images');
    } finally {
      setUploading(false);
    }
  };

  // Expose upload function to parent component
  if (onUpload) {
    onUpload.current = uploadImages;
  }

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const removeImage = (imageId) => {
    onImagesChange(images.filter(img => img.id !== imageId));
  };

  const moveImage = (fromIndex, toIndex) => {
    const newImages = [...images];
    const [movedImage] = newImages.splice(fromIndex, 1);
    newImages.splice(toIndex, 0, movedImage);
    onImagesChange(newImages);
  };

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          dragActive 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileSelect}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        
        <div className="space-y-2">
          <svg className="w-12 h-12 text-gray-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
          </svg>
          <div>
            <p className="text-gray-600">
              {uploading ? 'Uploading...' : 'Drop images here or click to select'}
            </p>
            <p className="text-xs text-gray-500">
              PNG, JPG, GIF up to 5MB each. Max {maxImages} images.
            </p>
          </div>
        </div>
      </div>

      {/* Image Preview Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((image, index) => (
            <div key={image.id} className="relative group">
              <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                <img
                  src={image.preview || image.url}
                  alt={image.name}
                  className="w-full h-full object-cover"
                />
              </div>
              
              {/* Image Controls */}
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 rounded-lg flex items-center justify-center">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex space-x-2">
                  {/* Move Left */}
                  {index > 0 && (
                    <button
                      onClick={() => moveImage(index, index - 1)}
                      className="p-1 bg-white rounded-full text-gray-700 hover:bg-gray-100"
                      title="Move Left"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path>
                      </svg>
                    </button>
                  )}
                  
                  {/* Remove */}
                  <button
                    onClick={() => removeImage(image.id)}
                    className="p-1 bg-red-500 rounded-full text-white hover:bg-red-600"
                    title="Remove Image"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                  </button>
                  
                  {/* Move Right */}
                  {index < images.length - 1 && (
                    <button
                      onClick={() => moveImage(index, index + 1)}
                      className="p-1 bg-white rounded-full text-gray-700 hover:bg-gray-100"
                      title="Move Right"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {/* Primary Image Badge */}
              {index === 0 && (
                <div className="absolute top-2 left-2 bg-blue-600 text-white px-2 py-1 rounded-full text-xs font-medium">
                  Primary
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Upload Progress */}
      {uploading && (
        <div className="flex items-center justify-center space-x-2 text-blue-600">
          <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm">Uploading images...</span>
        </div>
      )}
    </div>
  );
}
