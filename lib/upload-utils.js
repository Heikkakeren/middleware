import fs from 'fs';
import path from 'path';

export async function saveBase64Image(base64String, folder = 'uploads') {
  try {
    if (!base64String || !base64String.startsWith('data:image')) {
      throw new Error('Invalid base64 image format');
    }

    // Extract image data
    const matches = base64String.match(/^data:image\/([A-Za-z-+/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      throw new Error('Invalid base64 image format');
    }

    const imageType = matches[1];
    const imageData = matches[2];
    const buffer = Buffer.from(imageData, 'base64');

    // Validate size (max 2MB)
    if (buffer.length > 2 * 1024 * 1024) {
      throw new Error('Image size too large. Maximum 2MB');
    }

    // Create upload directory
    const uploadDir = path.join(process.cwd(), 'public', folder);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 15);
    const validExtensions = {
      'jpeg': 'jpg',
      'jpg': 'jpg',
      'png': 'png',
      'gif': 'gif',
      'webp': 'webp'
    };
    
    const ext = validExtensions[imageType.toLowerCase()] || 'jpg';
    const filename = `${folder}_${timestamp}_${random}.${ext}`;
    const filepath = path.join(uploadDir, filename);

    // Save file
    fs.writeFileSync(filepath, buffer);

    // Return accessible URL
    return `/${folder}/${filename}`;
  } catch (error) {
    console.error('Error saving base64 image:', error);
    throw error;
  }
}

export function deleteImageFile(imageUrl) {
  try {
    if (!imageUrl || typeof imageUrl !== 'string') {
      return;
    }

    // Only delete files from our uploads folder
    if (!imageUrl.startsWith('/uploads/') && !imageUrl.startsWith('/products/')) {
      return;
    }

    const filename = path.basename(imageUrl);
    const folder = imageUrl.split('/')[1];
    const filepath = path.join(process.cwd(), 'public', folder, filename);

    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
      console.log(`Deleted image file: ${filename}`);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Error deleting image file:', error);
    return false;
  }
}

export function validateImageFile(file) {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  const maxSize = 2 * 1024 * 1024; // 2MB

  if (!allowedTypes.includes(file.type)) {
    throw new Error('Invalid file type. Allowed: JPG, PNG, GIF, WebP');
  }

  if (file.size > maxSize) {
    throw new Error('File too large. Maximum 2MB');
  }

  return true;
}