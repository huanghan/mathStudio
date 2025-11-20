import { useState } from 'react';
import { X, Sparkles, Loader2 } from 'lucide-react';
import { API_KEY } from '../config/constants';
import type { SceneItem } from '../types';

interface AIModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentItems: SceneItem[];
  onGenerateScene: (items: SceneItem[]) => void;
}

export function AIModal({ isOpen, onClose, currentItems, onGenerateScene }: AIModalProps) {
  const [mode, setMode] = useState<'text-to-scene' | 'scene-to-text'>('text-to-scene');
  const [inputText, setInputText] = useState('');
  const [generatedText, setGeneratedText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    setIsLoading(true);
    setError('');
    setGeneratedText('');

    try {
      let prompt = "";
      let systemInstruction = "";

      if (mode === 'text-to-scene') {
        systemInstruction = `
          You are an AI assistant for a Math Visualization App.
          Your goal is to parse natural language math problems and convert them into a JSON array of scene items.
          Output only JSON. No markdown.
          
          The available item types and their specific schemas are:
          1. 'number-line': { type: 'number-line', x: number, y: number, props: { min: number, max: number, width: number } } 
          2. 'car': { type: 'car', x: number, y: number, props: { speed: number, direction: 1 or -1, color: string, label: string } } 
          3. 'point': { type: 'point', x: number, y: number, props: { label: string, color: string, speed: number, direction: 1 or -1 } } 
             (If point is moving, set speed > 0. If static, speed = 0 or omit.)
          4. 'bar': { type: 'bar', x: number, y: number, props: { length: number, color: string, label: string, speed: number, direction: 1 or -1 } }
        `;
        prompt = `Create a scene for this problem: "${inputText}". Return valid JSON array of items with type, x, y, props.`;
      } else {
        systemInstruction = `
          You are an AI assistant. Describe the scene as a Chinese math word problem.
        `;
        prompt = `Describe this scene: ${JSON.stringify(currentItems)}`;
      }

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          systemInstruction: { parts: [{ text: systemInstruction }] }
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message || 'API Error');
      let resultText = data.candidates[0].content.parts[0].text;

      if (mode === 'text-to-scene') {
        resultText = resultText.replace(/```json/g, '').replace(/```/g, '').trim();
        const items = JSON.parse(resultText);
        const itemsWithIds: SceneItem[] = items.map((item: Omit<SceneItem, 'id'>) => ({
          ...item,
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
        }));
        onGenerateScene(itemsWithIds);
        onClose();
      } else {
        setGeneratedText(resultText);
      }

    } catch (err) {
      console.error(err);
      setError('生成失败，请重试。' + (err instanceof Error ? err.message : ''));
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" 
      onClick={(e) => e.stopPropagation()}
    >
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg flex flex-col max-h-[90vh] animate-fadeIn">
        <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-indigo-50 to-purple-50 rounded-t-xl">
          <h2 className="text-lg font-bold text-indigo-800 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-500 fill-purple-100" />
            AI 智能助手
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-white/50 rounded-full transition-colors text-gray-500">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto">
          <div className="flex bg-gray-100 p-1 rounded-lg mb-6">
            <button 
              onClick={() => setMode('text-to-scene')} 
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                mode === 'text-to-scene' 
                  ? 'bg-white text-indigo-600 shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              📝 文字生成场景
            </button>
            <button 
              onClick={() => setMode('scene-to-text')} 
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                mode === 'scene-to-text' 
                  ? 'bg-white text-indigo-600 shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              👁️ 场景解读
            </button>
          </div>

          {mode === 'text-to-scene' ? (
            <div className="space-y-4">
              <textarea 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 min-h-[120px] text-sm" 
                placeholder="例如：甲车速度50向右，动点P速度10向左..." 
                value={inputText} 
                onChange={(e) => setInputText(e.target.value)} 
              />
            </div>
          ) : (
            <div className="space-y-4">
              {generatedText ? (
                <p className="text-sm text-gray-800 p-3 bg-gray-50 rounded border">{generatedText}</p>
              ) : (
                <p className="text-sm text-gray-500">点击下方按钮生成描述...</p>
              )}
            </div>
          )}
          {error && (
            <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>
          )}
        </div>

        <div className="p-5 border-t border-gray-100 bg-gray-50 rounded-b-xl flex justify-end gap-3">
          <button 
            onClick={onClose} 
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-200 rounded-lg"
          >
            取消
          </button>
          <button 
            onClick={handleGenerate} 
            disabled={isLoading || (mode === 'text-to-scene' && !inputText)} 
            className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white text-sm font-bold rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {mode === 'text-to-scene' ? '生成' : '解读'}
          </button>
        </div>
      </div>
    </div>
  );
}

