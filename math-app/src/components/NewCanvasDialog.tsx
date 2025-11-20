import { X, Save, FilePlus } from 'lucide-react';

interface NewCanvasDialogProps {
  isOpen: boolean;
  canvasName: string | null;
  onSave: () => void;
  onCancel: () => void;
}

export function NewCanvasDialog({ isOpen, canvasName, onSave, onCancel }: NewCanvasDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <FilePlus className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">新建画布</h2>
          </div>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6">
          <p className="text-gray-700 mb-2">
            当前画布有未保存的内容
            {canvasName && (
              <span className="font-semibold text-indigo-600">（{canvasName}）</span>
            )}
            ，新建画布将清空当前内容。
          </p>
          <p className="text-sm text-gray-500 mb-6">
            请选择是否先保存当前画布，然后再新建空画布。
          </p>

          <div className="flex gap-3">
            <button
              onClick={onSave}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              <Save className="w-4 h-4" /> 保存并新建
            </button>
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              取消
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

