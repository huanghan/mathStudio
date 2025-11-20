import type React from 'react';

// 场景项类型定义
export type ItemType = 'number-line' | 'car' | 'point' | 'bar' | 'txt';

export type ColorKey = 'blue' | 'red' | 'green' | 'orange' | 'gray' | 'black';

export interface NumberLineProps {
  min: number;
  max: number;
  width: number;
}

export interface CarProps {
  speed: number;
  direction: 1 | -1;
  color: ColorKey;
  label: string;
}

export interface PointProps {
  label: string;
  color: ColorKey;
  speed: number;
  direction: 1 | -1;
}

export interface BarProps {
  length: number;
  color: ColorKey;
  label: string;
  speed: number;
  direction: 1 | -1;
}

export interface TxtProps {
  text: string;
  fontFamily?: string;
  fontSize?: number;
  color?: string;
  backgroundColor?: string;
}

export type ItemProps = NumberLineProps | CarProps | PointProps | BarProps | TxtProps;

export interface SceneItem {
  id: string;
  type: ItemType;
  x: number;
  y: number;
  width?: number;
  height?: number;
  props: ItemProps;
}

export interface ToolboxItem {
  type: ItemType;
  label: string;
  icon: React.ReactNode;
  defaultProps: ItemProps;
}

export interface DraggingItem {
  id: string;
  startX: number;
  startY: number;
  initialItemX: number;
  initialItemY: number;
}

export interface SelectionBox {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

