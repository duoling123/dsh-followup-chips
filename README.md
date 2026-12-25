# 追问气泡（followup-chips）

DeepSeek Harness（DSH）插件：在**最新一条**已完成回复下方显示一排可点击的追问建议气泡——结合对话上下文，推荐可继续执行的任务。点击默认填入输入框，可设为直接发送。

> 名字说明：`followup-chips` 是英文技术名，其中 `chips` 是 UI 术语「气泡标签」的意思（**不是「芯片」**），对应中文名就叫**追问气泡**。若浏览器把页面自动翻译成「后续芯片」，属误译，请忽略。

纯 JavaScript，无构建步骤，无 `node_modules`。

## 特性

- **三种生成模式**（设置页切换，`localStorage` 持久化）：
  - `hybrid`（默认）：本地启发式即时给建议，再用 DSH 当前默认模型精炼补充；模型建议优先、本地补位，最多 4 条。
  - `heuristic`（仅本地）：不发任何请求，零延迟、零费用。
  - `llm`（仅模型）：只显示默认模型建议；失败或为空时回退本地，不留空白。
- **点击行为**：`fill`（默认，填入可编辑）/ `send`（立即提交）。
- **呈现方式**：横向（默认，自动换行）/ 竖向（每条占一行，气泡宽度按字数自适应）。
- **外观定制**：字号滑块（9–24px）、色相渐变滑块（0–360°）+ 红橙黄绿青蓝紫苹果标准色 + 默认/黑色、字体（系统/衬线/等宽）、气泡样式（默认/液态玻璃/柔光玻璃）。
- **运行状态**：设置页显示最近一次模型调用成功/失败（含模型名或错误信息），失败不再静默。
- 只有最新一条回复显示气泡，更早回合自动消失（不进上下文、不落盘）。

## 截图

**基本示例** —— 回复「你好」后，气泡推荐下一步任务：

![基本示例](docs/screenshots/01-hello.png)

**费用问答** —— 结合上下文给出贴合的追问：

![费用问答](docs/screenshots/02-token-cost.png)

**定价说明** —— 模型建议锚定回复内容：

![定价说明](docs/screenshots/03-pricing.png)

## 兼容性

- **DSH**：`0.3.0-rc.5`（桌面版，实测通过）。
- **Node**：≥ 17.3（Host 端使用 `AbortSignal.timeout` / `AbortSignal.any`）。DSH 桌面版内置 Node 24，满足要求。
- **运行环境**：DSH 桌面端（Electron / Chromium），无需额外依赖。

## 安装

> 两种方式任选其一。

### 方式一：插件面板导入（推荐）

1. 下载本仓库：`git clone <repo-url>`，或下载 Release 的 zip 解压。
2. 打开 DSH → 插件面板 → 导入插件 → 选择本目录。

### 方式二：profile 链接

在 `~/.dsh/profiles/<name>/package.json` 中：

```json
{
  "dependencies": {
    "@local/followup-chips": "link:<本目录绝对路径>"
  },
  "dsh": {
    "profile": {
      "bundles": ["@local/followup-chips"]
    }
  }
}
```

## 使用

1. 左下角头像 → 设置 → 追问气泡。
2. 选择生成方式、点击行为、呈现方式、字号、颜色、字体、气泡样式。
3. 回到对话发送一条消息，回复完成后气泡出现在其下方。

## 目录结构

```
followup-chips/
├── index.js            # Host 端：followupChips.suggest 远程方法（调用默认模型）
├── client.js           # Client 端：气泡渲染 + 本地启发式 + 设置页
├── cordis.patch.yml    # bundle patch
├── package.json
├── icon.svg
├── locale/             # 多语言资源（en / zh）
├── docs/DETAIL.md      # 详细说明
└── test/run-smoke.cjs  # 冒烟测试（Electron node 运行）
```

## 开发

- **改 `client.js`**：DSH 窗口 `Ctrl+R` 刷新即生效。
- **改 `index.js`（Host）**：重启 DSH，或用 `plugin_manager` 对 `@local/followup-chips` 先 `set_bundle enabled:false` 再 `enabled:true` 重载。
- Host / Client 是两套代码，改哪边重载哪边。

## 验证

```bash
# 语法检查（用 DSH 自带 Electron 当 Node）
ELECTRON_RUN_AS_NODE=1 "<DSH 目录>/DeepSeek Harness.exe" --check index.js
ELECTRON_RUN_AS_NODE=1 "<DSH 目录>/DeepSeek Harness.exe" --check client.js

# 冒烟测试
ELECTRON_RUN_AS_NODE=1 "<DSH 目录>/DeepSeek Harness.exe" test/run-smoke.cjs
```

## 数据与隐私

- 偏好存浏览器 `localStorage`（`followup-chips.*`），不存气泡内容。
- 仅「混合」「仅模型」会调用模型：把用户上一条消息与助手回复（截断后）发给 DSH 当前默认模型，不经过第三方服务；调用带 `sessionId` + `purpose: 'followup-chips'`，可在费用明细中识别。
- 本地建议纯前端计算，不发起任何请求。

## 许可证

[MIT](LICENSE)
