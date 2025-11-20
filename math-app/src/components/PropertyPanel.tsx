import { X, Settings, Trash2 } from 'lucide-react';
import { GRID_SIZE, COLORS } from '../config/constants';
import { TOOLBOX_ITEMS } from '../config/toolbox';
import { getCoordinateFromPixels, getPixelsFromCoordinate } from '../utils/coordinate';
import type { SceneItem } from '../types';

interface PropertyPanelProps {
  selectedItem: SceneItem | null;
  numberLine: SceneItem | undefined;
  isPlaying: boolean;
  onClose: () => void;
  onUpdateProps: (id: string, newProps: Partial<SceneItem['props']>) => void;
  onUpdatePosition: (id: string, x: number, y: number) => void;
  onUpdateSize: (id: string, width: number, height: number) => void;
  onCoordinateChange: (id: string, coordinate: number) => void;
  onDelete: (id: string) => void;
}

export function PropertyPanel({
  selectedItem,
  numberLine,
  isPlaying,
  onClose,
  onUpdateProps,
  onUpdatePosition,
  onUpdateSize,
  onCoordinateChange,
  onDelete,
}: PropertyPanelProps) {
  if (!selectedItem) return null;

  const handleCoordinateInputChange = (value: string) => {
    const coordinate = Number(value);
    if (isNaN(coordinate) || !numberLine) return;
    
    const newX = getPixelsFromCoordinate(coordinate, numberLine, GRID_SIZE);
    if (newX !== null) {
      onCoordinateChange(selectedItem.id, coordinate);
    }
  };

  return (
    <div
      className={`absolute top-0 right-0 h-full w-80 bg-white shadow-2xl z-40 border-l border-gray-200 transform transition-transform duration-300 ease-in-out ${
        selectedItem && !isPlaying ? 'translate-x-0' : 'translate-x-full'
      }`}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="h-full flex flex-col">
        <div className="p-5 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
              <Settings className="w-4 h-4 text-indigo-600" /> 配置属性
            </h3>
            <p className="text-xs text-gray-500 mt-1 font-mono">ID: {selectedItem.id.slice(-6)}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* 位置属性 */}
          <section>
            <h4 className="text-xs font-bold text-gray-400 uppercase mb-3 tracking-wider">位置</h4>
            {(selectedItem.type === 'car' || selectedItem.type === 'point' || selectedItem.type === 'bar') && numberLine ? (
              <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-200 mb-4">
                <label className="block text-xs font-bold text-indigo-600 mb-1">当前坐标 (x 轴)</label>
                <input
                  type="number"
                  step="any"
                  disabled={isPlaying}
                  value={getCoordinateFromPixels(selectedItem.x, numberLine) ?? ''}
                  onChange={(e) => handleCoordinateInputChange(e.target.value)}
                  className="w-full bg-transparent font-mono text-xl font-extrabold text-indigo-800 border-b border-indigo-300 focus:outline-none focus:border-indigo-500 disabled:opacity-70 disabled:border-gray-300"
                  placeholder="输入坐标值"
                />
              </div>
            ) : (selectedItem.type !== 'txt' && selectedItem.type !== 'number-line') && (
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 mb-4">
                <label className="block text-xs font-bold text-gray-600 mb-1">当前坐标 (数轴缺失)</label>
                <div className="w-full font-mono text-sm text-gray-500">
                  请添加数轴组件以启用数学坐标。
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                <label className="block text-xs text-gray-500 mb-1">X (像素)</label>
                <input
                  type="number"
                  disabled={isPlaying}
                  value={Math.round(selectedItem.x)}
                  onChange={(e) => onUpdatePosition(selectedItem.id, Number(e.target.value), selectedItem.y)}
                  className="w-full bg-transparent font-mono text-sm focus:outline-none text-gray-700 disabled:opacity-70"
                />
              </div>
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                <label className="block text-xs text-gray-500 mb-1">Y (像素)</label>
                <input
                  type="number"
                  disabled={isPlaying}
                  value={Math.round(selectedItem.y)}
                  onChange={(e) => onUpdatePosition(selectedItem.id, selectedItem.x, Number(e.target.value))}
                  className="w-full bg-transparent font-mono text-sm focus:outline-none text-gray-700 disabled:opacity-70"
                />
              </div>
            </div>
          </section>
          <hr className="border-gray-100" />

          {/* 尺寸属性 */}
          {selectedItem.width !== undefined && selectedItem.height !== undefined && (
            <>
              <section>
                <h4 className="text-xs font-bold text-gray-400 uppercase mb-3 tracking-wider">尺寸</h4>
                {selectedItem.type === 'point' ? (
                  // 点组件显示半径
                  <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-200">
                    <label className="block text-xs font-bold text-indigo-600 mb-1">半径 (像素)</label>
                    <input
                      type="number"
                      min="3"
                      step="1"
                      disabled={isPlaying}
                      value={Math.round((selectedItem.width || 20) / 2)}
                      onChange={(e) => {
                        const radius = Math.max(3, Number(e.target.value));
                        const diameter = radius * 2;
                        onUpdateSize(selectedItem.id, diameter, diameter);
                      }}
                      className="w-full bg-transparent font-mono text-xl font-extrabold text-indigo-800 border-b border-indigo-300 focus:outline-none focus:border-indigo-500 disabled:opacity-70"
                    />
                    <div className="text-xs text-indigo-600 mt-1">直径: {Math.round(selectedItem.width || 20)}px</div>
                  </div>
                ) : (
                  // 其他组件显示宽度和高度
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                      <label className="block text-xs text-gray-500 mb-1">宽度 (像素)</label>
                      <input
                        type="number"
                        min="20"
                        disabled={isPlaying}
                        value={Math.round(selectedItem.width)}
                        onChange={(e) => onUpdateSize(selectedItem.id, Number(e.target.value), selectedItem.height || 100)}
                        className="w-full bg-transparent font-mono text-sm focus:outline-none text-gray-700 disabled:opacity-70"
                      />
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                      <label className="block text-xs text-gray-500 mb-1">高度 (像素)</label>
                      <input
                        type="number"
                        min="20"
                        disabled={isPlaying}
                        value={Math.round(selectedItem.height)}
                        onChange={(e) => onUpdateSize(selectedItem.id, selectedItem.width || 100, Number(e.target.value))}
                        className="w-full bg-transparent font-mono text-sm focus:outline-none text-gray-700 disabled:opacity-70"
                      />
                    </div>
                  </div>
                )}
              </section>
              <hr className="border-gray-100" />
            </>
          )}

          {/* 组件参数 */}
          <section className="space-y-4">
            <h4 className="text-xs font-bold text-gray-400 uppercase mb-2 tracking-wider">
              {TOOLBOX_ITEMS.find(t => t.type === selectedItem.type)?.label} 参数
            </h4>

            {selectedItem.type === 'number-line' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">最小值</label>
                  <input
                    type="number"
                    disabled={isPlaying}
                    value={(selectedItem.props as { min: number }).min}
                    onChange={(e) => onUpdateProps(selectedItem.id, { min: Number(e.target.value) })}
                    className="w-full p-2 border rounded-lg disabled:bg-gray-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">最大值</label>
                  <input
                    type="number"
                    disabled={isPlaying}
                    value={(selectedItem.props as { max: number }).max}
                    onChange={(e) => onUpdateProps(selectedItem.id, { max: Number(e.target.value) })}
                    className="w-full p-2 border rounded-lg disabled:bg-gray-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">宽度</label>
                  <input
                    type="range"
                    disabled={isPlaying}
                    min="200"
                    max="1500"
                    value={(selectedItem.props as { width: number }).width}
                    onChange={(e) => onUpdateProps(selectedItem.id, { width: Number(e.target.value) })}
                    className="w-full disabled:opacity-50"
                  />
                  <div className="text-xs text-gray-500 mt-1 text-center">
                    {(selectedItem.props as { width: number }).width}px
                  </div>
                </div>
              </>
            )}

            {selectedItem.type === 'txt' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">文本内容</label>
                  <textarea
                    disabled={isPlaying}
                    value={(selectedItem.props as { text: string }).text}
                    onChange={(e) => onUpdateProps(selectedItem.id, { text: e.target.value })}
                    className="w-full p-2 border rounded-lg disabled:bg-gray-100 min-h-[120px] resize-y"
                    placeholder="输入笔记内容..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">字体</label>
                  <select
                    disabled={isPlaying}
                    value={(selectedItem.props as { fontFamily?: string }).fontFamily || 'Arial'}
                    onChange={(e) => onUpdateProps(selectedItem.id, { fontFamily: e.target.value })}
                    className="w-full p-2 border rounded-lg disabled:bg-gray-100"
                  >
                    <option value="Arial">Arial</option>
                    <option value="Times New Roman">Times New Roman</option>
                    <option value="Courier New">Courier New</option>
                    <option value="Verdana">Verdana</option>
                    <option value="Georgia">Georgia</option>
                    <option value="Comic Sans MS">Comic Sans MS</option>
                    <option value="Impact">Impact</option>
                    <option value="Trebuchet MS">Trebuchet MS</option>
                    <option value="Lucida Console">Lucida Console</option>
                    <option value="Microsoft YaHei">微软雅黑</option>
                    <option value="SimSun">宋体</option>
                    <option value="SimHei">黑体</option>
                    <option value="KaiTi">楷体</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">字体大小</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="8"
                      max="72"
                      step="1"
                      disabled={isPlaying}
                      value={(selectedItem.props as { fontSize?: number }).fontSize || 14}
                      onChange={(e) => onUpdateProps(selectedItem.id, { fontSize: Number(e.target.value) })}
                      className="flex-1 p-2 border rounded-lg disabled:bg-gray-100"
                    />
                    <span className="text-xs text-gray-500">px</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">文字颜色</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      disabled={isPlaying}
                      value={(selectedItem.props as { color?: string }).color || '#000000'}
                      onChange={(e) => onUpdateProps(selectedItem.id, { color: e.target.value })}
                      className="w-16 h-10 border rounded-lg disabled:opacity-50 cursor-pointer"
                    />
                    <input
                      type="text"
                      disabled={isPlaying}
                      value={(selectedItem.props as { color?: string }).color || '#000000'}
                      onChange={(e) => onUpdateProps(selectedItem.id, { color: e.target.value })}
                      className="flex-1 p-2 border rounded-lg disabled:bg-gray-100 font-mono text-sm"
                      placeholder="#000000"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">背景颜色</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      disabled={isPlaying}
                      value={(selectedItem.props as { backgroundColor?: string }).backgroundColor || '#FFFFFF'}
                      onChange={(e) => onUpdateProps(selectedItem.id, { backgroundColor: e.target.value })}
                      className="w-16 h-10 border rounded-lg disabled:opacity-50 cursor-pointer"
                    />
                    <input
                      type="text"
                      disabled={isPlaying}
                      value={(selectedItem.props as { backgroundColor?: string }).backgroundColor || '#FFFFFF'}
                      onChange={(e) => onUpdateProps(selectedItem.id, { backgroundColor: e.target.value })}
                      className="flex-1 p-2 border rounded-lg disabled:bg-gray-100 font-mono text-sm"
                      placeholder="#FFFFFF"
                    />
                  </div>
                </div>
              </>
            )}

            {(selectedItem.type === 'car' || selectedItem.type === 'point' || selectedItem.type === 'bar') && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {selectedItem.type === 'car' ? '名称' : '标签'}
                  </label>
                  <input
                    type="text"
                    disabled={isPlaying}
                    value={(selectedItem.props as { label: string }).label}
                    onChange={(e) => onUpdateProps(selectedItem.id, { label: e.target.value })}
                    className="w-full p-2 border rounded-lg disabled:bg-gray-100"
                  />
                </div>

                {selectedItem.type === 'bar' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">长度</label>
                    <input
                      type="range"
                      disabled={isPlaying}
                      min="20"
                      max="400"
                      value={(selectedItem.props as { length: number }).length}
                      onChange={(e) => onUpdateProps(selectedItem.id, { length: Number(e.target.value) })}
                      className="w-full disabled:opacity-50"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">速度</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      step="1"
                      disabled={isPlaying}
                      value={(selectedItem.props as { speed: number }).speed}
                      onChange={(e) => onUpdateProps(selectedItem.id, { speed: Number(e.target.value) })}
                      className="flex-1 p-2 border rounded-lg disabled:bg-gray-100"
                    />
                    <span className="text-xs text-gray-500">单位/秒</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">方向</label>
                  <div className="flex bg-gray-100 p-1 rounded-lg">
                    <button
                      disabled={isPlaying}
                      onClick={() => onUpdateProps(selectedItem.id, { direction: -1 })}
                      className={`flex-1 py-1.5 text-xs font-medium rounded-md disabled:opacity-50 ${
                        (selectedItem.props as { direction: 1 | -1 }).direction === -1
                          ? 'bg-white text-indigo-600 shadow-sm'
                          : 'text-gray-500'
                      }`}
                    >
                      向左
                    </button>
                    <button
                      disabled={isPlaying}
                      onClick={() => onUpdateProps(selectedItem.id, { direction: 1 })}
                      className={`flex-1 py-1.5 text-xs font-medium rounded-md disabled:opacity-50 ${
                        (selectedItem.props as { direction: 1 | -1 }).direction === 1
                          ? 'bg-white text-indigo-600 shadow-sm'
                          : 'text-gray-500'
                      }`}
                    >
                      向右
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>
          <hr className="border-gray-100" />

          {/* 颜色 */}
          {(selectedItem.type === 'point' || selectedItem.type === 'car' || selectedItem.type === 'bar') && (
            <section>
              <h4 className="text-xs font-bold text-gray-400 uppercase mb-3 tracking-wider">样式</h4>
              <div className="flex flex-wrap gap-3">
                {Object.keys(COLORS)
                  .filter(k => k !== 'black')
                  .map(color => {
                    const colorKey = color as 'blue' | 'red' | 'green' | 'orange' | 'gray';
                    return (
                      <button
                        key={color}
                        disabled={isPlaying}
                        onClick={() => onUpdateProps(selectedItem.id, { color: colorKey })}
                        className={`w-8 h-8 rounded-full border-2 disabled:opacity-50 ${
                          (selectedItem.props as { color: string }).color === color
                            ? 'ring-2 ring-offset-2 ring-indigo-500 border-transparent'
                            : 'border-transparent hover:scale-110'
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    );
                  })}
              </div>
            </section>
          )}
        </div>
        <div className="p-5 border-t border-gray-100 bg-gray-50">
          <button
            onClick={() => onDelete(selectedItem.id)}
            className="w-full flex items-center justify-center gap-2 bg-white border border-red-200 text-red-600 py-2.5 rounded-lg hover:bg-red-50 font-medium text-sm"
          >
            <Trash2 className="w-4 h-4" /> 删除
          </button>
        </div>
      </div>
    </div>
  );
}

