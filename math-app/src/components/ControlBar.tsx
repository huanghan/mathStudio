import { RotateCcw, ChevronRight, Play, Pause, History, Save, FolderOpen, FilePlus } from 'lucide-react';

interface ControlBarProps {
  itemsCount: number;
  isPlaying: boolean;
  timeElapsed: number;
  canReset: boolean;
  onPlay: () => void;
  onReset: () => void;
  onStep: () => void;
  onSaveClick: () => void;
  onNewCanvas: () => void;
}

export function ControlBar({
  itemsCount,
  isPlaying,
  timeElapsed,
  canReset,
  onPlay,
  onReset,
  onStep,
  onSaveClick,
  onNewCanvas,
}: ControlBarProps) {
  return (
    <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm z-20">
      <div className="flex items-center gap-6">
        <div className="text-sm text-gray-500">
          {itemsCount} 个对象 |{' '}
          {isPlaying ? (
            <span className="text-green-600 font-bold animate-pulse">运行中</span>
          ) : (
            '编辑模式'
          )}
        </div>
        <div className="text-sm font-bold text-gray-700 mr-4 flex items-center bg-gray-50 px-3 py-1 rounded-full border border-gray-200">
          <History className="w-4 h-4 text-indigo-500 mr-1" />
          时间 (T): <span className="text-indigo-600 ml-1 font-mono">{timeElapsed.toFixed(1)} s</span>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={onNewCanvas}
          disabled={isPlaying}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 border border-blue-200 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="新建画布"
        >
          <FilePlus className="w-4 h-4" /> 新建
        </button>
        <button
          onClick={onSaveClick}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 bg-white hover:bg-gray-100 rounded-lg transition-colors"
          title="保存画布"
        >
          <Save className="w-4 h-4" /> 保存
        </button>
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 bg-white hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="还原初始状态"
          disabled={!canReset}
        >
          <RotateCcw className="w-4 h-4" /> 还原
        </button>
        <button
          onClick={onStep}
          disabled={isPlaying}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-600 border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="单步运行 (1秒)"
        >
          <ChevronRight className="w-4 h-4" /> 单步 (1s)
        </button>
        <button
          onClick={onPlay}
          className={`flex items-center gap-2 px-6 py-2 text-white text-sm font-bold rounded-lg shadow-md transition-all ${
            isPlaying 
              ? 'bg-orange-500 hover:bg-orange-600' 
              : 'bg-green-600 hover:bg-green-700'
          }`}
          title={isPlaying ? '暂停' : '运行'}
        >
          {isPlaying ? (
            <>
              <Pause className="w-4 h-4 fill-current" /> 暂停
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" /> 运行
            </>
          )}
        </button>
      </div>
    </div>
  );
}

