import { X, Save, FolderOpen, Trash2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { 
  getAllCanvases, 
  getCanvasById, 
  saveCanvas, 
  deleteCanvas,
  formatTimestamp,
  type CanvasListItem 
} from '../utils/api';
import type { SceneItem } from '../types';

interface SaveLoadModalProps {
  isOpen: boolean;
  currentItems: SceneItem[];
  onClose: () => void;
  onLoad: (items: SceneItem[], canvasName?: string, canvasId?: string) => void;
  onSave?: (canvasName: string) => void;
}

export function SaveLoadModal({ isOpen, currentItems, onClose, onLoad, onSave }: SaveLoadModalProps) {
  const [savedCanvases, setSavedCanvases] = useState<CanvasListItem[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [newCanvasName, setNewCanvasName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadSavedCanvases();
    }
  }, [isOpen]);

  const loadSavedCanvases = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const canvases = await getAllCanvases();
      setSavedCanvases(canvases);
    } catch (error: any) {
      console.error('加载画布列表失败:', error);
      setError('加载画布列表失败，请检查服务器连接');
      setSavedCanvases([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!newCanvasName.trim()) {
      alert('请输入画布名称');
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      // 检查是否有同名画布
      const existing = savedCanvases.find(c => c.name === newCanvasName.trim());
      if (existing) {
        if (!confirm(`画布 "${newCanvasName.trim()}" 已存在，是否覆盖？`)) {
          setIsSaving(false);
          return;
        }
        // 使用现有ID覆盖
        await saveCanvas(existing.id, newCanvasName.trim(), JSON.parse(JSON.stringify(currentItems)));
      } else {
        // 创建新的画布，使用时间戳作为ID
        const id = formatTimestamp(new Date());
        await saveCanvas(id, newCanvasName.trim(), JSON.parse(JSON.stringify(currentItems)));
      }

      // 重新加载列表
      await loadSavedCanvases();
      // 更新当前画布标题
      onSave?.(newCanvasName.trim());
      setNewCanvasName('');
    } catch (error: any) {
      console.error('保存失败:', error);
      setError(`保存失败: ${error.message || '请检查服务器连接'}`);
      alert(`保存失败: ${error.message || '请检查服务器连接'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLoad = async (canvas: CanvasListItem) => {
    if (currentItems.length > 0) {
      if (!confirm('加载画布将替换当前内容，是否继续？')) {
        return;
      }
    }

    setIsLoading(true);
    setError(null);
    try {
      const canvasData = await getCanvasById(canvas.id);
      onLoad(canvasData.items, canvasData.name, canvas.id);
      onClose();
    } catch (error: any) {
      console.error('加载画布失败:', error);
      setError(`加载画布失败: ${error.message || '请检查服务器连接'}`);
      alert(`加载画布失败: ${error.message || '请检查服务器连接'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`确定要删除画布 "${name}" 吗？`)) {
      return;
    }

    setError(null);
    try {
      await deleteCanvas(id);
      // 重新加载列表
      await loadSavedCanvases();
    } catch (error: any) {
      console.error('删除失败:', error);
      setError(`删除失败: ${error.message || '请检查服务器连接'}`);
      alert(`删除失败: ${error.message || '请检查服务器连接'}`);
    }
  };

  const handleLoadFromFile = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const content = event.target?.result as string;
          const data = JSON.parse(content);
          
          if (!data.items || !Array.isArray(data.items)) {
            alert('文件格式不正确');
            return;
          }

          if (currentItems.length > 0) {
            if (!confirm('加载画布将替换当前内容，是否继续？')) {
              return;
            }
          }

          onLoad(data.items, data.name);
          onClose();
        } catch (error) {
          console.error('加载文件失败:', error);
          alert('加载文件失败，请检查文件格式');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const startEdit = (canvas: CanvasListItem) => {
    setEditingId(canvas.id);
    setEditingName(canvas.name);
  };

  const saveEdit = async (id: string) => {
    if (!editingName.trim()) {
      alert('名称不能为空');
      return;
    }

    setError(null);
    try {
      // 先获取画布数据
      const canvasData = await getCanvasById(id);
      // 使用新名称重新保存
      await saveCanvas(id, editingName.trim(), canvasData.items);
      // 重新加载列表
      await loadSavedCanvases();
      setEditingId(null);
      setEditingName('');
    } catch (error: any) {
      console.error('重命名失败:', error);
      setError(`重命名失败: ${error.message || '请检查服务器连接'}`);
      alert(`重命名失败: ${error.message || '请检查服务器连接'}`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-800">保存/加载画布</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* 保存区域 */}
          <section>
            <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
              <Save className="w-4 h-4" /> 保存当前画布
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={newCanvasName}
                onChange={(e) => setNewCanvasName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                placeholder="输入画布名称..."
                className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                disabled={isSaving}
              />
              <button
                onClick={handleSave}
                disabled={isSaving || !newCanvasName.trim()}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSaving ? '保存中...' : '保存'}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              画布将保存到服务器（文件名格式：YYYYMMDDHHmmSS.json，包含 name 字段）
            </p>
          </section>

          <hr className="border-gray-200" />

          {/* 加载区域 */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <FolderOpen className="w-4 h-4" /> 已保存的画布
              </h3>
              <button
                onClick={handleLoadFromFile}
                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                disabled={isLoading}
              >
                从文件加载...
              </button>
            </div>

            {isLoading && savedCanvases.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <p>加载中...</p>
              </div>
            ) : savedCanvases.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <p>暂无保存的画布</p>
                <p className="text-xs mt-1">保存的画布将显示在这里</p>
              </div>
            ) : (
              <div className="space-y-2">
                {savedCanvases.map((canvas) => (
                  <div
                    key={canvas.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      {editingId === canvas.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') saveEdit(canvas.id);
                              if (e.key === 'Escape') {
                                setEditingId(null);
                                setEditingName('');
                              }
                            }}
                            className="flex-1 px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            autoFocus
                          />
                          <button
                            onClick={() => saveEdit(canvas.id)}
                            className="px-2 py-1 text-xs bg-indigo-600 text-white rounded hover:bg-indigo-700"
                          >
                            保存
                          </button>
                          <button
                            onClick={() => {
                              setEditingId(null);
                              setEditingName('');
                            }}
                            className="px-2 py-1 text-xs bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                          >
                            取消
                          </button>
                        </div>
                      ) : (
                        <div>
                          <div className="font-medium text-gray-800 truncate">{canvas.name}</div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            ID: {canvas.id} · {new Date(canvas.savedAt).toLocaleString('zh-CN')}
                          </div>
                        </div>
                      )}
                    </div>
                    {editingId !== canvas.id && (
                      <div className="flex items-center gap-2 ml-4">
                        <button
                          onClick={() => handleLoad(canvas)}
                          disabled={isLoading}
                          className="px-3 py-1.5 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isLoading ? '加载中...' : '加载'}
                        </button>
                        <button
                          onClick={() => startEdit(canvas)}
                          disabled={isLoading}
                          className="px-3 py-1.5 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          重命名
                        </button>
                        <button
                          onClick={() => handleDelete(canvas.id, canvas.name)}
                          disabled={isLoading}
                          className="p-1.5 text-gray-400 hover:text-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          title="删除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
