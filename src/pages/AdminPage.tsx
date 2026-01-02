import { useState, useEffect } from 'react';
import { api, formatFileSize, type ServerInfo, type DirEntry } from '../api';
import type { FileInfo } from '../types';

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
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      <h1>文件传输管理</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* 左侧：文件浏览器 */}
        <div>
          <h3>选择文件（服务器端）</h3>

          {/* 路径导航 */}
          <div style={{ marginBottom: '10px', display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              onClick={handleGoUp}
              disabled={currentPath === '/' || loadingDir}
              style={{
                padding: '6px 12px',
                backgroundColor: currentPath === '/' ? '#ccc' : '#64748b',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: currentPath === '/' ? 'not-allowed' : 'pointer',
                fontSize: '13px',
              }}
            >
              ↑ 返回上级
            </button>
            <code style={{
              padding: '6px 10px',
              backgroundColor: '#f1f5f9',
              borderRadius: '4px',
              fontSize: '12px',
              flex: 1,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {currentPath}
            </code>
          </div>

          {/* 文件列表 */}
          <div style={{
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            height: '400px',
            overflowY: 'auto',
            backgroundColor: 'white',
          }}>
            {loadingDir ? (
              <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>加载中...</div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <tbody>
                  {dirEntries.map(entry => (
                    <tr
                      key={entry.path}
                      style={{
                        borderBottom: '1px solid #f1f5f9',
                        cursor: 'pointer',
                      }}
                      onClick={() => {
                        if (entry.isFile) {
                          handleToggleFile(entry.path);
                        }
                      }}
                    >
                      <td style={{ padding: '10px 12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <input
                            type="checkbox"
                            checked={selectedFiles.has(entry.path)}
                            onChange={() => handleToggleFile(entry.path)}
                            onClick={(e) => e.stopPropagation()}
                            style={{ cursor: 'pointer' }}
                            disabled={!entry.isFile}
                          />
                          <span style={{
                            fontSize: entry.isFile ? '14px' : '15px',
                            color: entry.isFile ? 'inherit' : '#0369a1',
                            fontWeight: entry.isFile ? 'normal' : 500,
                          }}>
                            {entry.isFile ? '📄' : '📁'} {entry.name}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: '10px 12px', fontSize: '12px', color: '#64748b', textAlign: 'right' }}>
                        {entry.size !== undefined ? formatFileSize(entry.size) : ''}
                      </td>
                      <td style={{ padding: '10px 12px', width: '60px' }}>
                        {!entry.isFile && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleNavigate(entry.path);
                            }}
                            style={{
                              padding: '4px 10px',
                              fontSize: '12px',
                              backgroundColor: '#0ea5e9',
                              color: 'white',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                            }}
                          >
                            打开
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* 添加按钮 */}
          <div style={{ marginTop: '10px', display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button
              onClick={handleAddSelected}
              disabled={selectedFiles.size === 0 || isAdding}
              style={{
                padding: '10px 20px',
                backgroundColor: selectedFiles.size > 0 ? '#0066cc' : '#cbd5e1',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: selectedFiles.size > 0 ? 'pointer' : 'not-allowed',
                fontSize: '14px',
              }}
            >
              {isAdding ? '添加中...' : `添加选中的文件 (${selectedFiles.size})`}
            </button>
          </div>
        </div>

        {/* 右侧：已选文件 */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h3 style={{ margin: 0 }}>已共享文件 ({files.length})</h3>
            {files.length > 0 && (
              <button
                onClick={handleClearAll}
                style={{
                  padding: '6px 12px',
                  backgroundColor: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '13px',
                }}
              >
                清空全部
              </button>
            )}
          </div>

          {files.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
              <p>暂无共享文件</p>
              <p style={{ fontSize: '13px' }}>在左侧浏览服务器目录，选择文件后添加</p>
            </div>
          ) : (
            <div style={{
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              height: '400px',
              overflowY: 'auto',
              backgroundColor: 'white',
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <tbody>
                  {files.map(file => (
                    <tr key={file.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px' }}>
                        <div style={{ fontWeight: 500, fontSize: '14px' }}>{file.name}</div>
                        <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px', fontFamily: 'monospace' }}>{file.path}</div>
                      </td>
                      <td style={{ padding: '12px', fontSize: '13px', color: '#64748b', textAlign: 'right' }}>
                        {formatFileSize(file.size)}
                      </td>
                      <td style={{ padding: '12px', textAlign: 'right' }}>
                        <button
                          onClick={() => handleDelete(file.id)}
                          style={{
                            padding: '5px 12px',
                            backgroundColor: '#ef4444',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px',
                          }}
                        >
                          删除
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* 访问地址 */}
      {accessUrl && (
        <div style={{ marginTop: '25px', padding: '15px', backgroundColor: '#f0f9ff', borderRadius: '8px' }}>
          <div style={{ marginBottom: '8px' }}>
            <strong style={{ color: '#0369a1', fontSize: '14px' }}>局域网访问地址：</strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <code style={{
              padding: '10px 15px',
              backgroundColor: 'white',
              border: '1px solid #bae6fd',
              borderRadius: '6px',
              fontSize: '15px',
              color: '#0284c7',
              fontFamily: 'monospace',
              flex: 1,
              minWidth: '200px'
            }}>
              {accessUrl}
            </code>
            <button
              onClick={() => navigator.clipboard.writeText(accessUrl)}
              style={{
                padding: '10px 16px',
                backgroundColor: '#0ea5e9',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              复制
            </button>
          </div>
          <p style={{ marginTop: '8px', fontSize: '12px', color: '#64748b' }}>
            💡 其他设备（手机、电脑）在同一局域网下访问此地址即可下载文件
          </p>
        </div>
      )}
    </div>
  );
}
