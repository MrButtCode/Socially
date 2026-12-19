import cloudinary from '../config/cloudinary.js';

export const MAX_VIDEO_SECONDS = 90;

// f_auto and q_auto let Cloudinary pick the best format and quality for each browser
const optimize = (url) => url.replace('/upload/', '/upload/f_auto,q_auto/');

export function uploadMedia(file) {
  const isVideo = file.mimetype.startsWith('video/');
  const resourceType = isVideo ? 'video' : 'image';

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'socially', resource_type: resourceType },
      (err, result) => {
        if (err) return reject(err);
        resolve({
          mediaUrl: optimize(result.secure_url),
          mediaType: resourceType,
          publicId: result.public_id,
          duration: result.duration || 0,
          thumbnail: isVideo
            ? cloudinary.url(result.public_id, { resource_type: 'video', format: 'jpg', secure: true })
            : '',
        });
      }
    );
    stream.end(file.buffer);
  });
}

export const deleteMedia = (publicId, type) =>
  cloudinary.uploader.destroy(publicId, { resource_type: type }).catch(() => {});