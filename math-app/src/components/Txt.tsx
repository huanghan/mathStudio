import { useState, useRef, useEffect } from 'react';
import { Minus, Plus } from 'lucide-react';

interface TxtProps {
  text: string;
  isPlaying: boolean;
  onUpdate: (newText: string) => void;
  width?: number;
  height?: number;
  fontFamily?: string;
  fontSize?: number;
  color?: string;
  backgroundColor?: string;
  isSelected?: boolean;
  onUpdateProps?: (props: { fontFamily?: string; fontSize?: number; color?: string; backgroundColor?: string }) => void;
}

export function Txt({ text, isPlaying, onUpdate, width = 200, height = 100, fontFamily = 'Arial', fontSize = 14, color = '#000000', backgroundColor = '#FFFFFF', isSelected = false, onUpdateProps }: TxtProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(text);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setEditText(text);
  }, [text]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [isEditing]);

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!isPlaying) {
      setIsEditing(true);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    // 如果正在编辑，阻止事件冒泡，避免触发拖拽
    if (isEditing) {
      e.stopPropagation();
    }
  };

  const handleBlur = (e: React.FocusEvent) => {
    // 如果焦点移动到工具栏，不关闭编辑状态
    const relatedTarget = e.relatedTarget as HTMLElement;
    if (relatedTarget && relatedTarget.closest('.txt-toolbar')) {
      return;
    }
    setIsEditing(false);
    onUpdate(editText);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      setIsEditing(false);
      onUpdate(editText);
    } else if (e.key === 'Escape') {
      setEditText(text);
      setIsEditing(false);
    }
  };

  const commonFonts = ['Arial', 'Times New Roman', 'Courier New', 'Verdana', 'Microsoft YaHei', 'SimSun', 'SimHei'];
  const commonColors = ['#000000', '#333333', '#666666', '#FF0000', '#00FF00', '#0000FF', '#FF00FF', '#00FFFF', '#FFFF00'];
  const commonBgColors = ['#FFFFFF', '#F0F0F0', '#FFFFE0', '#E6F3FF', '#FFE6E6', '#E6FFE6', '#E6E6FF', '#FFF0E6', '#F0E6FF'];

  const handleFontSizeChange = (delta: number) => {
    if (onUpdateProps) {
      const newSize = Math.max(8, Math.min(72, fontSize + delta));
      onUpdateProps({ fontSize: newSize });
    }
  };

  return (
    <div 
      className="border-2 border-gray-300 rounded-lg shadow-md p-3 flex flex-col relative group"
      style={{ width, height, minWidth: 200, backgroundColor }}
      onDoubleClick={handleDoubleClick}
      onMouseDown={handleMouseDown}
    >
      {/* 悬浮工具栏 - 仅在编辑状态时显示 */}
      {isEditing && !isPlaying && onUpdateProps && (
        <div 
          className="txt-toolbar absolute -top-12 left-0 bg-white border border-gray-300 rounded-lg shadow-lg p-2 flex items-center gap-1 z-50"
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onMouseUp={(e) => e.stopPropagation()}
        >
          {/* 字体选择 */}
          <select
            value={fontFamily}
            onChange={(e) => onUpdateProps({ fontFamily: e.target.value })}
            className="text-xs px-2 py-1 border rounded hover:bg-gray-50 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            onFocus={(e) => e.stopPropagation()}
          >
            {commonFonts.map(font => (
              <option key={font} value={font}>{font}</option>
            ))}
          </select>

          {/* 字体大小减小 */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleFontSizeChange(-1);
            }}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
            title="减小字体"
          >
            <Minus className="w-3 h-3" />
          </button>

          {/* 字体大小显示 */}
          <span className="text-xs px-2 py-1 min-w-[40px] text-center font-mono">{fontSize}px</span>

          {/* 字体大小增大 */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleFontSizeChange(1);
            }}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
            title="增大字体"
          >
            <Plus className="w-3 h-3" />
          </button>

          {/* 颜色选择 */}
          <div className="flex items-center gap-1 border-l border-gray-200 pl-1">
            {commonColors.map(c => (
              <button
                key={c}
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateProps({ color: c });
                }}
                className={`w-5 h-5 rounded border-2 transition-all ${
                  color === c ? 'border-indigo-500 scale-110' : 'border-gray-300 hover:border-gray-400'
                }`}
                style={{ backgroundColor: c }}
                title={c}
              />
            ))}
            <input
              type="color"
              value={color}
              onChange={(e) => {
                e.stopPropagation();
                onUpdateProps({ color: e.target.value });
              }}
              className="w-5 h-5 rounded border border-gray-300 cursor-pointer"
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              onFocus={(e) => e.stopPropagation()}
              title="自定义文字颜色"
            />
          </div>

          {/* 背景颜色选择 */}
          <div className="flex items-center gap-1 border-l border-gray-200 pl-1">
            <span className="text-xs text-gray-500 px-1">背景:</span>
            <div className="flex items-center gap-1">
              <div 
                className="w-5 h-5 rounded border border-gray-300"
                style={{ backgroundColor }}
                title={backgroundColor}
              />
              <select
                value={backgroundColor}
                onChange={(e) => {
                  e.stopPropagation();
                  onUpdateProps({ backgroundColor: e.target.value });
                }}
                className="text-xs px-2 py-1 border rounded hover:bg-gray-50 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                onClick={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                onFocus={(e) => e.stopPropagation()}
              >
                {commonBgColors.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
                <option value="custom">自定义...</option>
              </select>
              {backgroundColor && !commonBgColors.includes(backgroundColor) && (
                <input
                  type="color"
                  value={backgroundColor}
                  onChange={(e) => {
                    e.stopPropagation();
                    onUpdateProps({ backgroundColor: e.target.value });
                  }}
                  className="w-5 h-5 rounded border border-gray-300 cursor-pointer"
                  onClick={(e) => e.stopPropagation()}
                  onMouseDown={(e) => e.stopPropagation()}
                  onFocus={(e) => e.stopPropagation()}
                  title="自定义背景颜色"
                />
              )}
            </div>
          </div>
        </div>
      )}
      {isEditing ? (
        <textarea
          ref={textareaRef}
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className="w-full flex-1 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded"
          style={{ 
            height: '100%', 
            minHeight: '60px',
            fontFamily,
            fontSize: `${fontSize}px`,
            color
          }}
          onClick={(e) => e.stopPropagation()}
        />
      ) : (
        <div 
          className="whitespace-pre-wrap break-words select-none cursor-text flex-1 overflow-auto"
          style={{
            fontFamily,
            fontSize: `${fontSize}px`,
            color
          }}
        >
          {text || <span className="text-gray-400 italic">双击编辑文本...</span>}
        </div>
      )}
    </div>
  );
}

