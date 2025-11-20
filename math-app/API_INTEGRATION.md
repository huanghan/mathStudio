# API 集成说明

前端项目已集成后端 API 服务，实现画布的增删查改功能。

## 启动步骤

### 1. 启动后端服务器

```bash
cd math-app-server
npm install
npm start
```

服务器将在 `http://localhost:3001` 启动。

### 2. 启动前端应用

```bash
cd math-app
npm install
npm run dev
```

前端应用将在 `http://localhost:5173` 启动（或其他端口）。

## API 接口说明

### 获取所有画布列表
- **GET** `/api/canvases`
- 返回所有画布的文件ID和名称

### 根据ID获取单个画布
- **GET** `/api/canvas/:id`
- 参数：`id` (格式：YYYYMMDDHHmmSS)
- 返回完整的画布数据

### 保存画布
- **POST** `/api/canvas`
- 请求体：`{ id, name, items, savedAt }`
- 保存画布到服务器

### 删除画布
- **DELETE** `/api/canvas/:id`
- 参数：`id` (格式：YYYYMMDDHHmmSS)
- 删除指定的画布

## 功能说明

### 保存画布
1. 点击控制栏的"保存/加载"按钮
2. 输入画布名称
3. 点击"保存"按钮
4. 画布将保存到服务器的 `data` 目录，文件名格式为 `YYYYMMDDHHmmSS.json`

### 加载画布
1. 在保存/加载模态框中查看已保存的画布列表
2. 点击"加载"按钮加载画布
3. 或点击"从文件加载..."从本地 JSON 文件加载

### 重命名画布
1. 在画布列表中点击"重命名"按钮
2. 输入新名称
3. 点击"保存"或按 Enter 键

### 删除画布
1. 在画布列表中点击删除图标
2. 确认删除操作

## 数据存储

- 数据保存在 `math-app-server/data/` 目录
- `data/index.json` 存储所有画布的索引（ID和名称）
- `data/YYYYMMDDHHmmSS.json` 存储具体的画布数据

## 注意事项

1. 确保后端服务器正在运行，否则前端无法保存/加载画布
2. 如果服务器连接失败，会显示错误提示
3. 画布ID使用时间戳格式（YYYYMMDDHHmmSS），确保唯一性

