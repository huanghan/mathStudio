import { Divide, Circle, CarFront, Box, FileText } from 'lucide-react';
import type { ToolboxItem } from '../types';

export const TOOLBOX_ITEMS: ToolboxItem[] = [
  { 
    type: 'number-line', 
    label: '数轴', 
    icon: <Divide className="w-6 h-6" />, 
    defaultProps: { min: -50, max: 50, width: 1000 } 
  }, 
  { 
    type: 'point', 
    label: '点', 
    icon: <Circle className="w-4 h-4 fill-current" />, 
    defaultProps: { label: 'A', color: 'blue', speed: 0, direction: 1 } 
  },
  { 
    type: 'car', 
    label: '小车', 
    icon: <CarFront className="w-6 h-6" />, 
    defaultProps: { speed: 10, direction: 1, color: 'green', label: '甲' } 
  },
  { 
    type: 'bar', 
    label: '长条', 
    icon: <Box className="w-6 h-6" />, 
    defaultProps: { length: 100, color: 'orange', label: '路程', speed: 0, direction: 1 } 
  },
  { 
    type: 'txt', 
    label: '文本', 
    icon: <FileText className="w-6 h-6" />, 
    defaultProps: { text: '笔记内容', fontFamily: 'Arial', fontSize: 14, color: '#000000', backgroundColor: '#FFFFFF' } 
  },
];

