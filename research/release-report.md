# Website Release Report

- 用途：记录家事证据所网站从源码提交到 GitHub Pages 公网验收的真实发布状态。
- 创建时间：2026-12-14 00:55 CST
- 更新时间：2026-12-14 00:55 CST
- 生成工具：WorkBuddy
- 资料来源：Git/GitHub CLI、GitHub Pages API、curl、Node/Vite 测试与构建、WebKit 浏览器实测
- 完成状态：已生成 / 已验收
- 待验证事项：100 份脱敏样本实验；真实远程商业模型；Dify/n8n 本机完整部署；大陆多网络访问；如启用 CI 需要 `workflow` scope。

## Project

- 项目名称：家事证据所｜家庭痛点机会验证手册
- Version：1.0.0
- Branch：`main`，源码提交 `11a32c1548b1cc41756b27666274b2381dc935ff`
- Deployment branch：`gh-pages`，构建提交 `1202aa4769632fa1fe98fe9c7ecfa1e2b484f1eb`
- Repository：https://github.com/wulinjun007/family-care-evidence
- Platform：GitHub Pages（legacy branch source，根目录 `/`）
- Preview URL：`http://127.0.0.1:4173/`（本地生产预览；未使用平台 Preview，原因见限制）
- Production URL：https://wulinjun007.github.io/family-care-evidence/

## Release Status

**LIVE**

依据：GitHub Pages API 返回 `status: built`；公网 URL 返回 HTTP 200；桌面和手机端实际打开并完成核心操作；控制台 0 错误、0 警告；无 4xx/5xx；核心图片、视频、证据下载与 SEO 文件均返回 200。此处 LIVE 指网站本身已真实可访问，不代表家庭机会假设已经被商业验证。

## Completed

- 四类机会验证卡：养老、育儿、资产、家庭关系；包含付费方假设、一手来源、最小实验和停止线。
- 四种 AI 工作方式分层，明确评价标准、验证回路和目标函数，而非只谈 Prompt。
- 20 个 GitHub 自动化工作台/工作流：评分、版本、commit、许可证、中文机制图、证据和试跑指令。
- 三条可重放路径：正常执行、模拟远程超时后本地回退、人工退回后跨进程恢复。
- 两次模型失败和一次通过的真实 JSON、8 条运行轨迹与复跑脚本，均可在公网下载。
- 第一性原理七问、20 项偏航风险和 20+7 个思维模型。
- 7 天验证计划、本地勾选与 TXT 导出；无后端、无表单上传。
- 五轮去 AI 味迭代：内容人声、阅读节奏、真实证据、交互反馈、移动与无障碍。
- 夜读模式、键盘选项卡、跳转主内容、减少动态效果、打印样式。
- 6 组 Node 数据完整性测试与发布前依赖审计。

## Fixed

- 筛选后项目卡保持 `opacity: 0`，导致结果不可见。
- 项目总表不随搜索筛选同步。
- 320px 视口下分支步骤造成 11px 横向溢出。
- Escape 仅在焦点位于移动导航内时才关闭菜单。
- 复制失败仍显示“已复制”的虚报问题。
- 导出时过早撤销 Blob URL 可能取消下载。
- 夜读模式未同步浏览器主题色。
- 来源链接 `chinannews` 拼写错误。
- 全局 Git 的 `ghfast.top` 改写导致 GitHub HTTPS 推送认证失败；仅在当前仓库增加精确反向映射，未修改用户全局配置。

## Verification

| 项目 | 结果 |
|---|---|
| Build | `npm run build` 成功；HTML 1.47 kB、CSS 35.40 kB、JS 300.78 kB；输出 4.0 MB |
| Tests | `npm test` 6/6 通过 |
| Security | `npm audit` 0 vulnerabilities；未发现密钥、`.env`、私有凭据 |
| Desktop | 1440/1280/1024/768px 无横向溢出；首屏、项目、证据和手机截图已人工查看 |
| Mobile | 700/430/390/375/320px 均无横向溢出；390px 菜单、夜读和核心内容正常 |
| Core Flow | 机会切换、三分支播放、项目筛选/展开、复制反馈、验证卡下载均实测 |
| Media | 视频实际播放到 0.707 秒；原片无音轨；Dify 官方截图滚动后加载为 3102×1388 |
| Console | 本地与公网均为 0 Errors、0 Warnings |
| Network | 公网 9 个关键资源均 HTTP 200；无 4xx/5xx |
| SEO | title、description、canonical、Open Graph、favicon、robots.txt、sitemap.xml 均已发布 |
| Public performance | 单次 WebKit：TTFB 1108 ms、DCL 1976 ms、Load 1977 ms、LCP 2944 ms、Long Tasks 0 |
| Pages API | `gh-pages` 分支，状态 `built`，URL 可访问 |

## China / Compliance Notes

- 未配置自定义域名，未进入 ICP 备案与中国 Production 流程；不宣称 CHINA RELEASE LIVE。
- 核心图片、视频、字体、JS/CSS 和证据文件均由仓库/同源本地资源提供；来源链接为人工点击，不影响页面核心功能。
- 未做大陆多运营商、多设备真实访问测试。
- 表单不上传任何数据；医疗、心理、金融、法律判断明确由人和专业人员负责。

## Remaining Issues

- P0：无。
- P1：无。
- P2：Dify 因 Docker daemon 未运行、n8n 因依赖版本问题，保持“实测受限”，未伪装成完整部署。
- P2：真实远程商业模型未验证；只模拟不可达端点并验证本地回退。
- P2：当前 `gh` OAuth 缺少 `workflow` scope，未使用 GitHub Actions；源码更新后需重新构建并推送 `gh-pages` 分支。
- P2：独立 AI 发布审查因模型额度 429 失败；已用构建、测试、浏览器和人工清单替代。
- P3：公网性能为单次测量，未控制网络与 CDN 节点；需要至少 5 次重复测量。
- P3：100 倍能力只形成限定范围的实验方案，未执行 100 份脱敏样本对照实验。

## Next

1. 取得真实家庭支付、复购、取消和退款行为证据，再决定机会是否成立。
2. 固定 100 份脱敏样本，执行串行/并行/缓存/路由单变量实验，验证限定环节吞吐提升。
3. 如需 CI 自动部署，为 `gh` 增加 `workflow` scope 后恢复 Actions；否则维护 `gh-pages` 手动发布流程。
