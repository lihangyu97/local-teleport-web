import { useState, useEffect } from 'react';
import { api, formatFileSize } from '../api';
import type { FileInfo } from '../types';
import '../styles.css';

export function DownloadPage() {
  const [files, setFiles] = useState<FileInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadFiles = async () => {
    setRefreshing(true);
    try {
      const fetchedFiles = await api.getFiles();
      setFiles(fetchedFiles);
    } catch (error) {
      console.error('Failed to load files:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadFiles();
  }, []);

  const handleDownload = (file: FileInfo) => {
    const url = api.getDownloadUrl(file.id);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  if (loading) {
    return (
      <div className="container-narrow">
        <div className="empty-state">加载中...</div>
      </div>
    );
  }

  return (
    <div className="container-narrow">
      <div className="refresh-bar">
        <h1 className="page-title" style={{ margin: 0 }}>文件下载</h1>
        <button
          className="btn btn-primary btn-icon"
          onClick={loadFiles}
          disabled={refreshing}
        >
          <span className={refreshing ? 'spin' : ''}>⟳</span>
          {refreshing ? '刷新中...' : '刷新'}
        </button>
      </div>

      {files.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state-title">暂无可下载文件</p>
          <p className="empty-state-desc">请等待管理员添加文件</p>
        </div>
      ) : (
        <>
          {files.map(file => (
            <div key={file.id} className="file-card">
              <div className="file-card-info">
                <h3 className="file-card-name">{file.name}</h3>
                <p className="file-card-meta">{formatFileSize(file.size)}</p>
              </div>
              <button
                className="btn btn-primary"
                onClick={() => handleDownload(file)}
              >
                下载
              </button>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
