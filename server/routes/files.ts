import { Router } from 'express';
import { promises as fs } from 'fs';
import path from 'path';
import mime from 'mime-types';
import { v4 as uuidv4 } from 'uuid';
import { fileCache } from '../services/fileCache.js';
import type { FileInfo, FilesResponse, SuccessResponse } from '../types.js';

export interface DirEntry {
  name: string;
  path: string;
  isFile: boolean;
  size?: number;
}

export interface DirListResponse {
  entries: DirEntry[];
  currentPath: string;
  parentPath: string | null;
}

const router = Router();

router.get('/api/files', (_req, res): void => {
  res.json({ files: fileCache.getAllFiles() } satisfies FilesResponse);
});

// 列出目录内容
router.get('/api/dir/list', async (req, res): Promise<void> => {
  const { dirPath } = req.query;
  const targetPath = dirPath ? String(dirPath).trim() : '/';

  try {
    const entries: DirEntry[] = [];
    const items = await fs.readdir(targetPath, { withFileTypes: true });

    for (const item of items) {
      // 跳过隐藏文件
      if (item.name.startsWith('.')) continue;

      const fullPath = path.join(targetPath, item.name);
      try {
        const stats = await fs.stat(fullPath);
        entries.push({
          name: item.name,
          path: fullPath,
          isFile: item.isFile(),
          size: item.isFile() ? stats.size : undefined,
        });
      } catch {
        // Skip files we can't read
      }
    }

    // 排序：目录在前，按字母排序
    entries.sort((a, b) => {
      if (a.isFile !== b.isFile) return a.isFile ? 1 : -1;
      return a.name.localeCompare(b.name, 'zh-CN');
    });

    const parentPath = path.dirname(targetPath);
    res.json({
      entries,
      currentPath: targetPath,
      parentPath: parentPath === targetPath ? null : parentPath,
    } satisfies DirListResponse);
  } catch (error) {
    res.status(400).json({ error: 'Failed to read directory', message: (error as Error).message });
  }
});

// 添加文件路径到共享列表
router.post('/api/files/add', async (req, res): Promise<void> => {
  const { filePaths } = req.body;

  if (!filePaths || !Array.isArray(filePaths)) {
    res.status(400).json({ success: false, files: [] });
    return;
  }

  const addedFiles: FileInfo[] = [];

  for (const inputPath of filePaths) {
    try {
      const resolvedPath = path.resolve(inputPath);
      const stats = await fs.stat(resolvedPath);

      if (stats.isFile()) {
        const fileName = path.basename(resolvedPath);
        const fileInfo: FileInfo = {
          id: uuidv4(),
          name: fileName,
          path: resolvedPath,
          size: stats.size,
          type: mime.lookup(fileName) || 'application/octet-stream',
          addedAt: Date.now(),
        };
        fileCache.addFile(fileInfo);
        addedFiles.push(fileInfo);
      }
    } catch (error) {
      console.error(`Failed to access path: ${inputPath}`, error);
    }
  }

  res.json({ success: true, files: addedFiles });
});

router.delete('/api/files/:id', (req, res): void => {
  const { id } = req.params;
  const success = fileCache.removeFile(id);
  res.json({ success } satisfies SuccessResponse);
});

router.delete('/api/files', (_req, res): void => {
  fileCache.clearAll();
  res.json({ success: true } satisfies SuccessResponse);
});

export default router;
