/**
 * Image Upload Handler
 * Handles image file processing and conversion to base64
 */

import { genId } from '../canvas/canvasUtils';

/**
 * Process an image file and create an element object
 * @param {File} file - The image file to process
 * @param {Object} options - Optional positioning and sizing options
 * @returns {Promise<Object>} - Promise resolving to element object
 */
export function processImageFile(file, options = {}) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Invalid file type. Please select an image.'));
      return;
    }

    const reader = new FileReader();
    
    reader.onload = (event) => {
      const img = new Image();
      
      img.onload = () => {
        // Calculate dimensions while maintaining aspect ratio
        const ratio = img.width / img.height;
        const maxWidth = options.maxWidth || 300;
        const width = Math.min(img.width, maxWidth);
        const height = width / ratio;

        // Create element object
        const element = {
          id: genId(),
          type: 'image',
          x: options.x || 100,
          y: options.y || 100,
          width,
          height,
          dataUrl: event.target.result,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
        };

        resolve(element);
      };

      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };

      img.src = event.target.result;
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Trigger file input dialog for image upload
 * @param {Function} onImageProcessed - Callback with processed element
 */
export function triggerImageUpload(onImageProcessed) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  
  input.onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const element = await processImageFile(file);
      onImageProcessed(element);
    } catch (error) {
      console.error('Image upload error:', error);
      alert(error.message);
    }
  };

  input.click();
}
