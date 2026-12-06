# 🤝 参与开源共建指南 · Contributing to GuanCao (观草)

感谢你关注并参与 **观草 (GuanCao · `herbal-tea-compass`)** 的开源共建！无论你是前端可视化工程师、中医食养文化爱好者，还是双语翻译贡献者，都可以零门槛参与本项目。

---

## 🌟 最适合首次贡献的方向（Good First Issues）

1. **🍵 贡献地方特色熟水 / 节气食养茶方（零代码亦可！）**
   - 直接打开在线预览页右上角 **`➕ 贡献茶方/本草`**，勾选配方并自动生成标准 JSON 片段，一键 Fork 编辑 `src/data/presets.js` 或提交预填 Issue！
2. **🌿 扩充《药食同源》本草词条 (`src/data/botanicals.js`)**
   - 补充国家卫健委「按照传统既是食品又是中药材的物质」目录词条（如余甘子、覆盆子、栀子花、代代花、香橼、沙棘等），注明中英文学名、四气五味、升降浮沉与三焦归经。
3. **🛡️ 完善十八反 / 十九畏及现代慢病食养提示 (`src/data/contraindications.js`)**
   - 补充高尿酸、胃食管反流、蚕豆病等特殊人群饮茶提示与单元测试。
4. **🌍 多语言国际化 (`src/data/i18n.js`)**
   - 欢迎优化英文植物学表达，或新增繁體中文 (`zh-TW`)、日本語 (`ja`)、한국어 (`ko`) 词包。

---

## 🛠️ 本地开发与提交流程 · Local Workflow

本项目采用 **100% 原生 ES Modules + HTML5 Canvas**，**零外部运行时依赖**，克隆即跑（需 Node.js `>= 20.0.0`）：

```bash
git clone https://github.com/aicuc/herbal-tea-compass.git
cd herbal-tea-compass

# 1. 启动本地热预览开发服 (默认 http://127.0.0.1:4187)
npm start

# 2. 修改 src/data/* 后重新生成结构化 JSON 数据包
npm run build:data

# 3. 运行语法、零依赖与引用完整性校验
npm run check

# 4. 运行全部自动化单元测试
npm test
```

提交 Pull Request 前请确保以上四条命令全部绿色通过。

---

## 📏 架构与设计铁律

- **零外部运行时依赖（Zero Runtime Dependencies）**：请勿在 `package.json` 引入任何第三方运行时包，亦勿在 HTML 引入外部 CDN 脚本。
- **严谨克制的食养科普边界**：所有描述请紧扣《中国药典》与传统药食同源茶饮文化，不做夸大治病承诺，保留清晰的安全禁忌与就医免责声明。
