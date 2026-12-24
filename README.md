# 梁远文 · 个人技术简历网站

纯原生零构建（HTML + CSS + ES Module）精密工程纸稿风个人简历站点，基于三个真实在线运行项目整理编写：

1. **SemiBond-MES**（半导体先进封装 EAP + Fab-MES）— [源码](https://github.com/Hyiii123/SemiBond-MES) ｜ [在线演示](https://semi.zhiwenedu.online)
2. **PressFit-Master & MES**（新能源精密伺服压装上位机 + SCADA/MES）— [源码](https://github.com/Hyiii123/PressFit-Master) ｜ [在线演示](https://pressfit.zhiwenedu.online)
3. **智问学伴**（高并发微服务与多智能体自适应导学平台）— [源码](https://github.com/Hyiii123/my-porject) ｜ [在线演示](https://zhiwenedu.online)

## 特性

- **零构建部署**：无需 `node_modules` 或打包工具，推送到 `main` 即可发布至 GitHub Pages。
- **多岗位视角切换**：顶栏支持一键切换「综合全栈 / 工业软件与 EAP / Java 微服务与 AI」，自动重排并突出对应项目与技能组。
- **交互式架构图弹窗**：每个项目均可打开原生 `<dialog>` 弹窗，查看精密工程蓝图风内联 SVG 架构图与关键量化依据。
- **浅/深色自适应与 A4 PDF 导出**：默认跟随系统偏好，右上角支持手动切换并持久化；内置 `@media print` 专版 A4 白底排版，点击「导出 A4 PDF」即可打印或另存为清晰 PDF。

## 修改个人信息

所有可编辑信息（姓名、邮箱、电话、城市、教育背景、项目文字、指标数据）均集中在 [`data/resume.js`](./data/resume.js) 中。修改完成后提交推送即可自动更新。

> 提示：若仓库设为公开，请勿在 `data/resume.js` 中提交敏感个人隐私信息（如身份证号、住址等）。

## 开启 GitHub Pages

1. 打开仓库 `Settings → Pages`；
2. `Source` 选择 **GitHub Actions**（本仓库已内置 `.github/workflows/pages.yml`）；
3. 访问 `https://hyiii123.github.io/Personal-Resume/`。
