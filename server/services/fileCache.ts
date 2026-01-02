import { FileInfo } from '../types.js';

class FileCacheService {
  private cache: Map<string, FileInfo> = new Map();

  addFile(fileInfo: FileInfo): FileInfo {
    this.cache.set(fileInfo.id, fileInfo);
    return fileInfo;
  }

  getFile(id: string): FileInfo | undefined {
    return this.cache.get(id);
  }

  getAllFiles(): FileInfo[] {
    return Array.from(this.cache.values()).sort((a, b) => b.addedAt - a.addedAt);
  }

  removeFile(id: string): boolean {
    return this.cache.delete(id);
  }

  clearAll(): void {
    this.cache.clear();
  }

  get count(): number {
    return this.cache.size;
  }
}

export const fileCache = new FileCacheService();
