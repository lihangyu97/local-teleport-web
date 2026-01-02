import { Router } from 'express';
import { createReadStream, existsSync } from 'fs';
import { fileCache } from '../services/fileCache.js';

const router = Router();

router.get('/api/download/:id', (req, res) => {
  const { id } = req.params;
  const file = fileCache.getFile(id);

  if (!file) {
    return res.status(404).json({ error: 'File not found' });
  }

  if (!existsSync(file.path)) {
    return res.status(404).json({ error: 'File does not exist on disk' });
  }

  res.setHeader('Content-Type', file.type);
  res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.name)}"`);
  res.setHeader('Content-Length', file.size.toString());

  const fileStream = createReadStream(file.path);
  fileStream.pipe(res);

  fileStream.on('error', (error) => {
    console.error('Error streaming file:', error);
    res.status(500).json({ error: 'Failed to stream file' });
  });
});

export default router;
