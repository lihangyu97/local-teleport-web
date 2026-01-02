import type { FileInfo, FilesResponse, SuccessResponse } from './types';

const API_BASE = '/api';

export interface ServerInfo {
  ip: string;
  port: number;
  homeDir: string;
}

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

export const api = {
  async getServerInfo(): Promise<ServerInfo> {
    const res = await fetch(`${API_BASE}/info`);
    return await res.json();
  },

  async getFiles(): Promise<FileInfo[]> {
    const res = await fetch(`${API_BASE}/files`);
    const data: FilesResponse = await res.json();
    return data.files;
  },

  async listDir(dirPath: string): Promise<DirListResponse> {
    const res = await fetch(`${API_BASE}/dir/list?dirPath=${encodeURIComponent(dirPath)}`);
    if (!res.ok) {
      throw new Error('Failed to list directory');
    }
    return await res.json();
  },

  async addFilePaths(filePaths: string[]): Promise<FileInfo[]> {
    const res = await fetch(`${API_BASE}/files/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filePaths }),
    });

    if (!res.ok) {
      throw new Error('Failed to add file paths');
    }

    const data = await res.json();
    return data.files;
  },

  async deleteFile(id: string): Promise<boolean> {
    const res = await fetch(`${API_BASE}/files/${id}`, {
      method: 'DELETE',
    });
    const data: SuccessResponse = await res.json();
    return data.success;
  },

  async clearAllFiles(): Promise<boolean> {
    const res = await fetch(`${API_BASE}/files`, {
      method: 'DELETE',
    });
    const data: SuccessResponse = await res.json();
    return data.success;
  },

  getDownloadUrl(id: string): string {
    return `${API_BASE}/download/${id}`;
  },
};

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
