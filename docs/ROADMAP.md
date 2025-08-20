## 路线图（12 周）

- 第 1-2 周：项目搭建（Vite/Tauri/Tailwind），设计系统雏形
- 第 3-4 周：核心聊天与流式渲染，会话存储（内存 -> SQLite）
- 第 5-6 周：多模型适配层（OpenAI/Anthropic/Gemini/Ollama/国内），统一接口
- 第 7-8 周：个性化设置、主题与快捷键、菜单栏入口
- 第 9-10 周：macOS 深度集成（Keychain、通知、全局快捷键）
- 第 11-12 周：性能优化、E2E 测试、发布

### 关键任务

- 安全存储：macOS Keychain（已接入命令）
- 数据持久化：SQLite（sqlx / tauri-plugin-sql 方案对比评估）
- 插件体系：Provider 扩展点 + UI 插槽 + Action Pipeline


