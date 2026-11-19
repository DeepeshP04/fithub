import { Router } from 'express';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { mkdir, unlink } from 'node:fs/promises';
import { fileTypeFromBuffer } from 'file-type';
import { v2 as cloudinary } from 'cloudinary';
import { requirePermission } from '../middleware/authenticate.js';
import { asyncHandler, HttpError } from '../utils/errors.js';

const router = Router();
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const allowedTypes = new Map([
  ['image/jpeg','jpg'],['image/png','png'],['image/webp','webp'],['image/avif','avif'],
]);
const upload = multer({
  storage:multer.memoryStorage(),
  limits:{ fileSize:MAX_FILE_BYTES, files:1 },
});
const uploadsDirectory = path.resolve(process.env.UPLOADS_DIR || './uploads');

async function saveCloudImage(buffer, filename) {
  if (!process.env.CLOUDINARY_URL) throw new HttpError(500, 'Cloud image storage is not configured.');
  cloudinary.config({ secure:true });
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder:'fithub', public_id:filename, resource_type:'image', overwrite:false },
      (error, result) => error ? reject(error) : resolve({ url:result.secure_url, storage:'cloudinary', publicId:result.public_id })
    );
    stream.end(buffer);
  });
}

router.post('/', requirePermission('gallery.upload'), (req, res, next) => {
  upload.single('image')(req, res, (error) => {
    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') return next(new HttpError(413, 'Image must be 5 MB or smaller.'));
    if (error) return next(error);
    next();
  });
}, asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Choose an image to upload.');
  const detected = await fileTypeFromBuffer(req.file.buffer);
  const extension = detected && allowedTypes.get(detected.mime);
  if (!extension) throw new HttpError(415, 'Only JPEG, PNG, WebP, or AVIF images are accepted.');
  const filename = `${randomUUID()}.${extension}`;
  let result;
  if ((process.env.STORAGE_DRIVER || 'local') === 'cloudinary') {
    result = await saveCloudImage(req.file.buffer, filename.replace(/\.[^.]+$/, ''));
  } else {
    await mkdir(uploadsDirectory, { recursive:true });
    const filePath = path.join(uploadsDirectory, filename);
    const { writeFile } = await import('node:fs/promises');
    await writeFile(filePath, req.file.buffer, { flag:'wx' });
    result = {
      url:`${(process.env.PUBLIC_API_URL || '').replace(/\/$/,'')}/uploads/${filename}`,
      storage:'local',
      filename,
    };
  }
  res.status(201).json(result);
}));

router.delete('/:filename', requirePermission('gallery.delete'), asyncHandler(async (req, res) => {
  const filename = req.params.filename;
  if (path.basename(filename) !== filename || !/^[0-9a-f-]{36}\.(jpg|png|webp|avif)$/.test(filename)) {
    throw new HttpError(400, 'Invalid upload filename.');
  }
  try {
    await unlink(path.join(uploadsDirectory, filename));
  } catch (error) {
    if (error.code === 'ENOENT') throw new HttpError(404, 'Upload not found.');
    throw error;
  }
  res.status(204).end();
}));
export default router;
