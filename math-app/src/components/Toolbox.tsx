import { Move, MousePointer2, Sparkles, ChevronLeft, ChevronRight, BookOpen, ChevronDown, ChevronUp, Edit2, Trash2, X, Check } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { TOOLBOX_ITEMS } from '../config/toolbox';
import { getAllCanvases, getCanvasById, saveCanvas, deleteCanvas, type CanvasListItem } from '../utils/api';
import type { ToolboxItem } from '../types';
import type { SceneItem } from '../types';

interface ToolboxProps {
  isPlaying: boolean;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onToolDragStart: (tool: ToolboxItem) => void;
  onAIModalOpen: () => void;
  onLoadCanvas: (items: SceneItem[], canvasName?: string, canvasId?: string) => void;
}

export function Toolbox({ isPlaying, isCollapsed, onToggleCollapse, onToolDragStart, onAIModalOpen, onLoadCanvas }: ToolboxProps) {
  const [myProblems, setMyProblems] = useState<CanvasListItem[]>([]);
  const [isProblemsExpanded, setIsProblemsExpanded] = useState(false);
  const [isLoadingProblems, setIsLoadingProblems] = useState(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadMyProblems = useCallback(async () => {
    setIsLoadingProblems(true);
    try {
      const canvases = await getAllCanvases();
      setMyProblems(canvases);
    } catch (error) {
      console.error('加载我的题目失败:', error);
      setMyProblems([]);
    } finally {
      setIsLoadingProblems(false);
    }
  }, []);

  useEffect(() => {
    if (isProblemsExpanded && !isCollapsed) {
      loadMyProblems();
    }
  }, [isProblemsExpanded, isCollapsed, loadMyProblems]);

  const handleLoadProblem = async (canvas: CanvasListItem) => {
    if (isPlaying) {
      alert('演示进行中，请先停止演示');
      return;
    }

    if (!confirm('加载画布将替换当前内容，是否继续？')) {
      return;
    }

    setLoadingId(canvas.id);
    try {
      const canvasData = await getCanvasById(canvas.id);
      onLoadCanvas(canvasData.items, canvasData.name, canvas.id);
    } catch (error) {
      console.error('加载画布失败:', error);
      alert('加载画布失败，请检查服务器连接');
    } finally {
      setLoadingId(null);
    }
  };

  const handleStartEdit = (canvas: CanvasListItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(canvas.id);
    setEditingName(canvas.name);
  };

  const handleSaveEdit = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    
    if (!editingName.trim()) {
      alert('名称不能为空');
      return;
    }

    try {
      // 获取画布数据
      const canvasData = await getCanvasById(id);
      // 使用新名称重新保存
      await saveCanvas(id, editingName.trim(), canvasData.items);
      // 重新加载列表
      await loadMyProblems();
      setEditingId(null);
      setEditingName('');
    } catch (error) {
      console.error('修改标题失败:', error);
      alert('修改标题失败，请检查服务器连接');
    }
  };

  const handleCancelEdit = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditingId(null);
    setEditingName('');
  };

  const handleDelete = async (canvas: CanvasListItem, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!confirm(`确定要删除题目 "${canvas.name}" 吗？`)) {
      return;
    }

    setDeletingId(canvas.id);
    try {
      await deleteCanvas(canvas.id);
      // 重新加载列表
      await loadMyProblems();
    } catch (error) {
      console.error('删除失败:', error);
      alert('删除失败，请检查服务器连接');
    } finally {
      setDeletingId(null);
    }
  };
  if (isCollapsed) {
    return (
      <div className="w-12 bg-white border-r border-gray-200 flex flex-col shadow-lg z-10">
        <button
          onClick={onToggleCollapse}
          className="w-full h-12 flex items-center justify-center hover:bg-gray-50 transition-colors border-b border-gray-100"
          title="展开工具栏"
        >
          <ChevronRight className="w-5 h-5 text-gray-600" />
        </button>
        <div className="flex-1 flex flex-col items-center py-4 gap-2">
          <button
            onClick={onAIModalOpen}
            className="w-8 h-8 flex items-center justify-center bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all"
            title="AI 智能助手"
          >
            <Sparkles className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col shadow-lg z-10 transition-all">
      <div className="p-5 border-b border-gray-100 flex items-center justify-between">
        <div className="flex-1">
          <h1 className="text-lg font-bold flex items-center gap-2 text-indigo-600">
            <Move className="w-5 h-5" /> 数学应用题编辑器
          </h1>
          <p className="text-xs text-gray-400 mt-1">V 1.4.1 长条可移动</p>
        </div>
        <button
          onClick={onToggleCollapse}
          className="p-1.5 hover:bg-gray-100 rounded transition-colors"
          title="收起工具栏"
        >
          <ChevronLeft className="w-4 h-4 text-gray-600" />
        </button>
      </div>

      <div className="p-4 flex-1 overflow-y-auto">
        <button 
          onClick={onAIModalOpen} 
          className="w-full mb-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-3 rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all flex items-center justify-center gap-2 font-bold text-sm group"
        >
          <Sparkles className="w-4 h-4 group-hover:animate-pulse" /> AI 智能助手
        </button>

        <h2 className="text-xs font-bold text-gray-400 mb-4 uppercase tracking-wider">组件库</h2>
        <div className="grid grid-cols-2 gap-3">
          {TOOLBOX_ITEMS.map((tool) => (
            <div
              key={tool.type}
              draggable={!isPlaying}
              onDragStart={() => onToolDragStart(tool)}
              className={`flex flex-col items-center justify-center p-4 bg-slate-50 border border-slate-200 rounded-xl cursor-move transition-all active:scale-95 group ${
                isPlaying ? 'opacity-50 cursor-not-allowed' : 'hover:bg-indigo-50 hover:border-indigo-200 hover:shadow-md'
              }`}
            >
              <div className="text-slate-500 group-hover:text-indigo-500 mb-2 transition-colors">
                {tool.icon}
              </div>
              <span className="text-xs font-medium text-slate-600">{tool.label}</span>
            </div>
          ))}
        </div>
        
        <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-100">
          <div className="flex items-start gap-2">
            <MousePointer2 className="w-4 h-4 text-blue-500 mt-0.5" />
            <div className="text-xs text-blue-700 leading-relaxed">
              <span className="font-bold">操作提示：</span>
              {isPlaying 
                ? '演示进行中... 点击重置可恢复编辑。' 
                : '摆放好组件后，点击右上角的"运行"或"单步"按钮开始演示。'}
            </div>
          </div>
        </div>

        {/* 我的题目区域 */}
        <div className="mt-6">
          <button
            onClick={() => setIsProblemsExpanded(!isProblemsExpanded)}
            className="w-full flex items-center justify-between p-3 bg-red-50 border-2 border-red-200 rounded-lg hover:bg-red-100 transition-colors"
            disabled={isPlaying}
          >
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-red-600" />
              <span className="text-sm font-bold text-red-700">我的题目</span>
            </div>
            {isProblemsExpanded ? (
              <ChevronUp className="w-4 h-4 text-red-600" />
            ) : (
              <ChevronDown className="w-4 h-4 text-red-600" />
            )}
          </button>

          {isProblemsExpanded && (
            <div className="mt-2 max-h-64 overflow-y-auto space-y-1">
              {isLoadingProblems ? (
                <div className="text-center py-4 text-gray-400 text-xs">加载中...</div>
              ) : myProblems.length === 0 ? (
                <div className="text-center py-4 text-gray-400 text-xs">
                  <p>暂无保存的题目</p>
                  <p className="mt-1">保存的画布将显示在这里</p>
                </div>
              ) : (
                myProblems.map((canvas) => (
                  <div
                    key={canvas.id}
                    className="w-full bg-white border border-gray-200 rounded hover:bg-gray-50 transition-colors group"
                  >
                    {editingId === canvas.id ? (
                      <div className="p-2">
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveEdit(canvas.id);
                            if (e.key === 'Escape') handleCancelEdit();
                          }}
                          onClick={(e) => e.stopPropagation()}
                          className="w-full px-2 py-1 text-xs border rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 mb-2"
                          autoFocus
                        />
                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => handleSaveEdit(canvas.id, e)}
                            className="flex-1 px-2 py-1 text-[10px] bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors flex items-center justify-center gap-1"
                          >
                            <Check className="w-3 h-3" /> 保存
                          </button>
                          <button
                            onClick={(e) => handleCancelEdit(e)}
                            className="flex-1 px-2 py-1 text-[10px] bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition-colors flex items-center justify-center gap-1"
                          >
                            <X className="w-3 h-3" /> 取消
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="p-2 relative">
                        <button
                          onClick={() => handleLoadProblem(canvas)}
                          disabled={isPlaying || loadingId === canvas.id || deletingId === canvas.id}
                          className="w-full text-left pr-8 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <div className="font-medium text-xs text-gray-800 truncate">{canvas.name}</div>
                          <div className="text-[10px] text-gray-500 mt-0.5 truncate">
                            {new Date(canvas.savedAt).toLocaleDateString('zh-CN')}
                          </div>
                          {loadingId === canvas.id && (
                            <div className="text-[10px] text-indigo-600 mt-1">加载中...</div>
                          )}
                          {deletingId === canvas.id && (
                            <div className="text-[10px] text-red-600 mt-1">删除中...</div>
                          )}
                        </button>
                        <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => handleStartEdit(canvas, e)}
                            disabled={isPlaying || loadingId === canvas.id || deletingId === canvas.id}
                            className="p-1 text-blue-600 hover:bg-blue-100 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="修改标题"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => handleDelete(canvas, e)}
                            disabled={isPlaying || loadingId === canvas.id || deletingId === canvas.id}
                            className="p-1 text-red-600 hover:bg-red-100 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="删除题目"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

