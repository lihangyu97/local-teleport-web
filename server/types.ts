export interface FileInfo {
  id: string;
  name: string;
  path: string;
  size: number;
  type: string;
  addedAt: number;
}

export interface FilesResponse {
  files: FileInfo[];
}

export interface SuccessResponse {
  success: boolean;
}
