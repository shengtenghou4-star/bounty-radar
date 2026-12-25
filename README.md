# Bounty Radar · 悬赏机会雷达

Search public GitHub issues and compare eligible tasks by estimated net earnings per hour.

先估投入回报，再决定哪张公开任务单值得接。

**[Open in browser · 在线体验](https://huggingface.co/spaces/shengtenghou4/bounty-radar)** · [Offline ZIP · 离线包](https://github.com/shengtenghou4-star/bounty-radar/releases/download/v1.0.0-rc.1/bounty-radar-v1.0.0-rc.1.zip) · [Report an issue](https://github.com/shengtenghou4-star/bounty-radar/issues)

Rank engineering work by expected hourly value. Search a public GitHub repository on demand or append JSON. No token required. Check terms and edit estimates before including imported issues.

Download the ZIP, extract it and open index.html. Usage counters are off by default and stay in this browser when enabled.

![Bounty Radar](preview.jpg)

## 快速开始

解压后直接打开 index.html。建议使用近期桌面版 Edge 或 Chrome，主功能可断网使用。

手动录入或展开 GitHub 查询，填写公开仓库 owner/repo。仅当点击查询时向 api.github.com 发送仓库名和固定过滤条件，不附凭据或本地清单。仅查标题含 bounty、未指派的前 50 条公开未关闭议题。可能受网络和匿名额度限制。也可运行 python scan.py owner/repo tasks.json 后追加导入。点击任务外链会打开 GitHub。

## 范围和限制

首屏三条为虚构示例。新查询结果先排除，解析的美元金额需核实。编辑四项条件概率、成本和工时后再恢复参与排序。每小时预期净收益等于赏金乘四项概率、减现金成本，再除以工时，最低 0.5 小时。结果不保证付款。清单保存在本机。导出包含任务内容，分享前请检查。

## 数据与统计

可用简体中文、繁體中文、English、日本語、한국어、Español、Français、Deutsch、Português、Русский 和 العربية 切换主要界面。浏览器记住语言选择。清除站点数据或移动本地页面可能导致本机记录不可用。

右上角的使用统计默认关闭。开启后按 UTC 日累计打开、主要操作和业务导出次数，下次读取时只保留最近 30 个 UTC 日。导出的统计 JSON 只含产品、格式版本、三项累计值。无设备标识和后台上报。停用统计会删除计数，保留独立的业务数据。

## Build · 构建

Run `python build.py` with Python 3.10+ to rebuild the standalone index.html from the sources. Edit ui.js, common.js, style.css or locale.txt before rebuilding.
Online search sends the repository name and fixed filters to GitHub only when requested. For the CLI, run `python scan.py owner/repository tasks.json` and import the JSON. Review each imported issue before including it in your ranking.

## License · 许可

[MIT](LICENSE) · v1.0.0-rc.1 · Pre-release / 发布候选版
