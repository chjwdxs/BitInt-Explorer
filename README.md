# BitInt Explorer

一个用于理解整数类型位表示的交互式可视化工具

![BitInt Explorer](https://img.shields.io/badge/Version-2.1.0-blue.svg)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow.svg)
![License](https://img.shields.io/badge/License-MIT-green.svg)

## 🎯 项目简介

BitInt Explorer 是一个纯原生 JavaScript 实现的整数类型位表示法可视化工具，旨在帮助用户建立对各种整数类型（有符号/无符号）的位级直觉。通过交互式界面，用户可以直观地看到整数的二进制表示、十六进制表示和十进制表示之间的实时转换。

## ✨ 主要特性

### 🔢 多类型支持
- **标准整数类型**
  - char (8-bit signed)
  - uchar (8-bit unsigned)
  - short (16-bit signed)
  - ushort (16-bit unsigned)
  - int (32-bit signed)
  - uint (32-bit unsigned)
  - long (64-bit signed)
  - ulong (64-bit unsigned)
- **自定义整数类型**
  - 支持用户自定义任意位宽的有符号/无符号整数
  - 自动生成类型名称 (如: int24, uint12)
  - 支持 1-128 位的自定义位宽

### 🎨 交互功能
- **位级编辑**: 点击位格在 0/1 之间切换
- **多种输入方式**: 
  - 十六进制输入 (0x...)
  - 十进制输入 (支持正负数)
  - 二进制输入 (0b...)
  - 位格点击切换
- **便捷按钮**: 常用值、边界值、2的幂次值和位模式测试值一键设置
- **实时同步**: 位表示 ↔ 十六进制 ↔ 十进制 ↔ 有符号/无符号解释

### 🎨 用户体验
- **主题切换**: 支持浅色/深色主题
- **响应式设计**: 适配不同屏幕尺寸
- **实时预览**: 自定义整数类型添加时的实时预览
- **智能验证**: 输入验证和错误提示
- **双重解释**: 同时显示有符号和无符号的十进制值

## 🚀 快速开始

### 环境要求
- 现代浏览器 (支持 ES6+)
- 本地 HTTP 服务器 (开发用)

### 安装和运行

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd floatConverter2
   ```

2. **启动本地服务器**
   ```bash
   # 使用 Python
   python -m http.server 8080
   
   # 或使用 Node.js
   npx http-server -p 8080
   
   # 或使用其他 HTTP 服务器
   ```

3. **访问应用**
   ```
   http://localhost:8080
   ```

## 📖 使用指南

### 基本操作

1. **查看整数表示**
   - 每种类型显示位格、十六进制、十进制和有/无符号解释
   - 位格颜色表示不同字段：蓝色(数据位)

2. **编辑数值**
   - **点击位格**: 在 0/1 之间切换
   - **十六进制输入**: 输入 0x... 格式
   - **十进制输入**: 输入整数数字、支持负数
   - **二进制输入**: 输入 0b... 格式

3. **快捷按钮**
   - **常用值**: 0, 1, -1, 255, 256, 65535, 65536
   - **边界值**: 最小值、最大值、中间值
   - **2的幂次值**: 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024等
   - **位模式测试值**: 0x55, 0xAA, 0xFF等及其扩展版本
   - **比例值**: 1/4值、中间值等

### 自定义整数类型

1. **添加自定义类型**
   - 在页面下方找到"添加自定义整数类型"区域
   - 选择符号性: 有符号 或 无符号
   - 设置位数 (1-128)
   - 查看实时预览，点击"添加类型"

2. **类型命名规则**
   ```
   [signed|unsigned][bits]
   
   示例:
   - signed24: 有符号24位整数
   - unsigned12: 无符号12位整数
   ```

3. **删除自定义类型**
   - 点击自定义类型标题旁的"删除"按钮

### 键盘快捷键
- **Enter**: 在输入框中快速提交
- **Ctrl+R**: 重置当前格式为 π 值

## 🏗️ 技术架构

### 技术栈
- **前端**: 纯原生 JavaScript (ES6+)
- **样式**: 原生 CSS3 (支持 CSS 变量)
- **无外部依赖**: 完全自包含

### 核心模块

1. **类型管理** (`TYPES`, `CustomTypeManager`)
   - 内置整数类型定义
   - 自定义整数类型的增删改查
   - 类型验证和名称生成

2. **位运算** (`packBits`, `unpackBits`)
   - 位域的组装和解析
   - 大整数处理 (BigInt)
   - 位宽约束和掩码

3. **数值转换** (`encodeFromNumber`, `decodeToNumber`)
   - 有符号/无符号整数编码/解码
   - 补码表示处理
   - 边界值处理 (溢出/下溢)

4. **UI 渲染** (`renderBlock`, `renderAllTypes`)
   - 动态 DOM 生成
   - 事件绑定
   - 实时更新

### 文件结构
```
intConverter2/
├── index.html          # 主页面
├── app.js             # 核心 JavaScript 逻辑
├── styles.css         # 样式定义
└── README.md          # 项目文档
```

## 🎨 自定义和扩展

### 添加新的内置类型
```javascript
// 在 TYPES 数组中添加
{
  key: "custom_type",
  title: "Custom Type",
  bits: 32,       // 位数
  signed: true,   // 是否有符号
  isCustom: false
}
```

### 修改主题颜色
```css
:root {
  /* 位字段配色 */
  --color-data: #8ea1ff;   /* 数据位 */
}
```

### 添加特殊值按钮
```javascript
specials.appendChild(makeBtn("自定义值", () => {
  setFromNumber(yourCustomValue);
}));
```

## 🔧 开发指南

### 代码风格
- 使用 ES6+ 语法
- 驼峰命名法
- 详细的注释
- 模块化设计

### 关键设计原则
1. **数值精度**: 使用 BigInt 处理位操作，避免精度损失
2. **用户体验**: 实时反馈，智能验证，错误处理
3. **可扩展性**: 模块化设计，易于添加新格式
4. **性能优化**: 事件防抖，DOM 复用

### 调试技巧
1. **浏览器控制台**: 查看 `FORMATS` 数组和 `CustomFormatManager`
2. **位域验证**: 使用 `hexFromBits()` 检查位表示
3. **数值验证**: 使用 `decodeToNumber()` 验证解码结果

## 🐛 常见问题

### Q: 为什么有符号整数显示负数时是这样的位模式？
A: 有符号整数使用补码表示，负数的位模式是对应正数的反码再加1。

### Q: 自定义整数类型的最大位数是多少？
A: 支持 1-128 位的自定义整数类型。

### Q: 如何重置类型到初始值？
A: 使用 Ctrl+R 快捷键或点击 "0" 按钮。

### Q: 为什么无符号整数不能表示负数？
A: 无符号整数只能表示非负值，范围为 0 到 2^n-1。

## 📚 参考资料

- [整数的二进制表示](https://en.wikipedia.org/wiki/Binary_number)
- [有符号数的表示方法](https://en.wikipedia.org/wiki/Signed_number_representations)
- [补码](https://en.wikipedia.org/wiki/Two%27s_complement)
- [C语言数据类型](https://en.cppreference.com/w/c/language/arithmetic_types)
- [整数溢出](https://en.wikipedia.org/wiki/Integer_overflow)

## 🤝 贡献指南

欢迎提交 Issues 和 Pull Requests！

1. Fork 项目
2. 创建特性分支
3. 提交更改
4. 推送到分支
5. 创建 Pull Request

## 📄 许可证

本项目采用 MIT 许可证。详见 [LICENSE](LICENSE) 文件。

## 📞 联系方式

如有问题或建议，请通过以下方式联系：

- 提交 Issue
- 发送邮件
- 项目讨论区

## 📋 更新日志

### v2.1.0 (最新版本)

#### 🐛 主要修复
- **大整数精度修复**: 修复了64位整数类型(long/ulong)的精度丢失问题
  - 现在可以正确显示完整的64位整数范围
  - long最大值：9223372036854775807
  - ulong最大值：18446744073709551615

#### ✨ 功能改进
- **特殊值按钮优化**:
  - 新增了2的幂次值按钮（2, 4, 8, 16, 32, 64, 128, 256, 512, 1024等）
  - 添加了位模式测试值按钮（0x55, 0xAA, 0xFF等及其扩展版本）
  - 新增了比例值按钮（中间值、1/4值）
  - 所有特殊值按钮根据类型位宽和符号性自适应显示

#### 🎨 UI/UX改进
- 修复了特殊值按钮文本被截断的问题
- 优化了按钮样式，确保长文本完整显示
- 改进了按钮容器的布局和对齐方式

#### 🔧 Bug修复
- 修复了0xAAAAAAAAAAAAAAAA按钮显示错误的问题
- 解决了十六进制位模式的前导零问题
- 确保所有位模式按钮的正确显示

#### ⚙️ 技术改进
- 增强了BigInt类型支持
- 优化了数值转换逻辑
- 改进了响应式设计

### v2.0.0
- 初始版本发布
- 支持多种标准整数类型
- 自定义整数类型功能
- 主题切换和响应式设计

---

**享受探索整数的乐趣！** 🎉