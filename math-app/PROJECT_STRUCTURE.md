# 项目结构说明

## 目录结构

```
math-app/
├── src/
│   ├── components/          # React 组件
│   │   ├── AIModal.tsx     # AI 智能助手模态框
│   │   ├── Bar.tsx          # 长条组件
│   │   ├── Canvas.tsx       # 画布组件
│   │   ├── Car.tsx          # 小车组件
│   │   ├── ControlBar.tsx   # 控制栏组件
│   │   ├── NumberLine.tsx   # 数轴组件
│   │   ├── Point.tsx        # 点组件
│   │   ├── PropertyPanel.tsx # 属性面板组件
│   │   └── Toolbox.tsx      # 工具箱组件
│   ├── config/              # 配置文件
│   │   ├── constants.ts     # 常量配置（GRID_SIZE, COLORS, API_KEY）
│   │   └── toolbox.ts       # 工具箱配置
│   ├── types/               # TypeScript 类型定义
│   │   └── index.ts         # 所有类型定义
│   ├── utils/               # 工具函数
│   │   ├── animation.ts     # 动画相关函数
│   │   └── coordinate.ts   # 坐标转换函数
│   ├── App.tsx              # 主应用组件
│   ├── main.tsx             # 应用入口
│   └── index.css             # 全局样式（Tailwind CSS）
├── public/                   # 静态资源
├── index.html               # HTML 模板
├── package.json             # 项目依赖
├── tailwind.config.js       # Tailwind CSS 配置
├── tsconfig.json            # TypeScript 配置
└── vite.config.ts          # Vite 配置
```

## 模块说明

### 组件层 (components/)
- **AIModal**: AI 智能助手，支持文字生成场景和场景解读
- **Canvas**: 画布组件，负责渲染所有场景项
- **ControlBar**: 顶部控制栏，包含播放、暂停、单步、还原等控制
- **PropertyPanel**: 右侧属性面板，用于编辑选中项的属性
- **Toolbox**: 左侧工具箱，包含可拖拽的组件
- **NumberLine/Car/Point/Bar**: 各种场景项的渲染组件

### 配置层 (config/)
- **constants.ts**: 全局常量（网格大小、颜色配置、API 密钥）
- **toolbox.ts**: 工具箱项配置

### 类型层 (types/)
- 定义了所有 TypeScript 类型，包括 SceneItem、ItemType、各种 Props 等

### 工具层 (utils/)
- **animation.ts**: 动画逻辑，处理场景项的位置更新
- **coordinate.ts**: 坐标转换工具，处理像素坐标和数学坐标的转换

## 设计原则

1. **单一职责**: 每个组件和函数只负责一个明确的功能
2. **可维护性**: 代码按功能模块化，便于维护和扩展
3. **类型安全**: 使用 TypeScript 确保类型安全
4. **组件化**: UI 拆分为独立组件，便于复用和测试

## 扩展指南

### 添加新的场景项类型

1. 在 `types/index.ts` 中添加新的类型定义
2. 在 `config/toolbox.ts` 中添加工具箱配置
3. 创建新的组件文件（如 `components/NewItem.tsx`）
4. 在 `components/Canvas.tsx` 中添加渲染逻辑
5. 在 `components/PropertyPanel.tsx` 中添加属性编辑界面
6. 在 `utils/animation.ts` 中添加动画逻辑（如需要）

### 修改样式

- 全局样式: `src/index.css`
- Tailwind 配置: `tailwind.config.js`
- 组件样式: 使用 Tailwind CSS 类名

