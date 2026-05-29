/**
 * Compresses an image (given as a base64 data URL or File) to a max dimension
 * and JPEG quality, returning a compressed base64 data URL.
 *
 * @param {string|File} source  - base64 data URL or File object
 * @param {number} maxSize      - max width/height in px (default 800)
 * @param {number} quality      - JPEG quality 0-1 (default 0.75)
 * @returns {Promise<string>}   - compressed base64 JPEG data URL
 */
export function compressImage(source, maxSize = 800, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      let { width, height } = img;

      // Scale down if either dimension exceeds maxSize
      if (width > maxSize || height > maxSize) {
        if (width > height) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      resolve(canvas.toDataURL('image/jpeg', quality));
    };

    img.onerror = () => reject(new Error('Failed to load image for compression'));

    if (typeof source === 'string') {
      img.src = source;
    } else {
      // File / Blob
      const reader = new FileReader();
      reader.onload = (e) => { img.src = e.target.result; };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(source);
    }
  });
}
