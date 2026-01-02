import { useState, useEffect } from 'react';
import { api, formatFileSize, type ServerInfo, type DirEntry } from '../api';
import type { FileInfo } from '../types';
import '../styles.css';

export function AdminPage() {
  const [files, setFiles] = useState<FileInfo[]>([]);
  const [serverInfo, setServerInfo] = useState<ServerInfo | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // 文件浏览器状态
  const [currentPath, setCurrentPath] = useState<string>('/');
  const [dirEntries, setDirEntries] = useState<DirEntry[]>([]);
  const [loadingDir, setLoadingDir] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());

  const loadFiles = async () => {
    const fetchedFiles = await api.getFiles();
    setFiles(fetchedFiles);
  };

  const loadDir = async (path: string) => {
    setLoadingDir(true);
    try {
      const result = await api.listDir(path);
      setCurrentPath(result.currentPath);
      setDirEntries(result.entries);
      setSelectedFiles(new Set());
    } catch (error) {
      console.error('Failed to load directory:', error);
      alert('无法读取该目录');
    } finally {
      setLoadingDir(false);
    }
  };

  useEffect(() => {
    loadFiles();
    api.getServerInfo().then((info) => {
      setServerInfo(info);
      loadDir(info.homeDir);
    });
  }, []);

  const handleNavigate = (path: string) => {
    loadDir(path);
  };

  const handleGoUp = () => {
    const parts = currentPath.split('/').filter(p => p);
    parts.pop();
    const parentPath = parts.length > 0 ? '/' + parts.join('/') : '/';
    loadDir(parentPath);
  };

  const handleToggleFile = (path: string) => {
    const newSelected = new Set(selectedFiles);
    if (newSelected.has(path)) {
      newSelected.delete(path);
    } else {
      newSelected.add(path);
    }
    setSelectedFiles(newSelected);
  };

  const handleAddSelected = async () => {
    if (selectedFiles.size === 0) return;

    setIsAdding(true);
    try {
      const addedFiles = await api.addFilePaths(Array.from(selectedFiles));
      setFiles(prev => [...addedFiles, ...prev]);
      setSelectedFiles(new Set());
      alert(`成功添加 ${addedFiles.length} 个文件`);
    } catch (error) {
      console.error('Add failed:', error);
      alert('添加失败');
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个文件吗？')) return;
    const success = await api.deleteFile(id);
    if (success) {
      setFiles(prev => prev.filter(f => f.id !== id));
    }
  };

  const handleClearAll = async () => {
    if (!confirm('确定要清空所有文件吗？')) return;
    const success = await api.clearAllFiles();
    if (success) {
      setFiles([]);
    }
  };

  const accessUrl = serverInfo ? `http://${serverInfo.ip}:${serverInfo.port}` : null;

  return (
    <div className="container">
      <h1 className="page-title">文件传输管理</h1>

      <div className="grid-2">
        {/* 左侧：文件浏览器 */}
        <div>
          <h2 className="section-title">选择文件（服务器端）</h2>

          {/* 路径导航 */}
          <div className="path-bar">
            <button
              className="btn btn-secondary btn-sm"
              onClick={handleGoUp}
              disabled={currentPath === '/' || loadingDir}
            >
              ↑ 返回上级
            </button>
            <div className="path-display">{currentPath}</div>
          </div>

          {/* 文件列表 */}
          <div className="file-browser">
            {loadingDir ? (
              <div className="empty-state">加载中...</div>
            ) : (
              dirEntries.map(entry => (
                <div
                  key={entry.path}
                  className="file-list-item"
                  onClick={() => entry.isFile && handleToggleFile(entry.path)}
                >
                  <input
                    type="checkbox"
                    checked={selectedFiles.has(entry.path)}
                    onChange={() => handleToggleFile(entry.path)}
                    onClick={e => e.stopPropagation()}
                    disabled={!entry.isFile}
                    style={{ marginRight: 12 }}
                  />
                  <span className={`file-icon ${entry.isFile ? '' : 'directory'}`}>
                    {entry.isFile ? '📄' : '📁'}
                  </span>
                  <span className={`file-name ${entry.isFile ? '' : 'directory'}`}>
                    {entry.name}
                  </span>
                  {entry.size !== undefined && (
                    <span className="file-size">{formatFileSize(entry.size)}</span>
                  )}
                  {!entry.isFile && (
                    <button
                      className="btn btn-primary btn-sm file-action"
                      onClick={e => {
                        e.stopPropagation();
                        handleNavigate(entry.path);
                      }}
                    >
                      打开
                    </button>
                  )}
                </div>
              ))
            )}
          </div>

          {/* 添加按钮 */}
          <div className="toolbar" style={{ marginTop: 12 }}>
            <button
              className="btn btn-primary"
              onClick={handleAddSelected}
              disabled={selectedFiles.size === 0 || isAdding}
            >
              {isAdding ? '添加中...' : `添加选中的文件 (${selectedFiles.size})`}
            </button>
          </div>
        </div>

        {/* 右侧：已选文件 */}
        <div>
          <div className="card-header" style={{ borderRadius: '8px 8px 0 0' }}>
            <h2 className="section-title" style={{ margin: 0 }}>已共享文件 ({files.length})</h2>
            {files.length > 0 && (
              <button className="btn btn-danger btn-sm" onClick={handleClearAll}>
                清空全部
              </button>
            )}
          </div>

          {files.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <p className="empty-state-title">暂无共享文件</p>
                <p className="empty-state-desc">在左侧浏览服务器目录，选择文件后添加</p>
              </div>
            </div>
          ) : (
            <div className="card" style={{ marginTop: 0 }}>
              <div className="card-body file-browser" style={{ height: 360 }}>
                <table className="table">
                  <tbody>
                    {files.map(file => (
                      <tr key={file.id}>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ fontWeight: 500, fontSize: '14px' }}>{file.name}</div>
                          <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: 2, fontFamily: 'monospace' }}>{file.path}</div>
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: '13px', color: '#6b7280', textAlign: 'right' }}>
                          {formatFileSize(file.size)}
                        </td>
                        <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(file.id)}>
                            删除
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 访问地址 */}
      {accessUrl && (
        <div className="access-card">
          <div className="access-card-title">局域网访问地址：</div>
          <div className="access-url-display">
            <code className="access-url">{accessUrl}</code>
            <button
              className="btn btn-primary"
              onClick={() => navigator.clipboard.writeText(accessUrl)}
            >
              复制
            </button>
          </div>
          <p className="access-hint">💡 其他设备（手机、电脑）在同一局域网下访问此地址即可下载文件</p>
        </div>
      )}
    </div>
  );
}
