# 暖暖日记 · V2

一份从零实现的日常健康手账。用原生 HTML、CSS 和 JavaScript 编写，无需安装前端依赖。默认从空白开始，记录留在当前浏览器。

## 在线演示

[打开暖暖日记 V2](https://fqq-537.github.io/warm-health-diary-v2/) · [使用虚构数据体验](https://fqq-537.github.io/warm-health-diary-v2/?demo=1#home)

## 界面截图

以下为运行中的 V2 实际截图，使用内置的**虚构演示数据**。

| 桌面概览 | 手机概览 |
| :-- | :-- |
| <img src="docs/desktop.png" width="660" alt="桌面端今日概览"> | <img src="docs/mobile.png" width="240" alt="手机端今日概览"> |

| 饮食记录 | 经期日历 |
| :-- | :-- |
| ![饮食记录页面](docs/food.png) | ![经期日历页面](docs/cycle.png) |

## 功能

- **今日**：快捷入口、四类摘要、最近体重趋势和连续记录天数。
- **体重**：每日一条记录，支持查看近 14 天、近 30 天及全部趋势。
- **饮食**：按餐次记录食物和估算热量，查看当日餐次分布。
- **运动**：记录已完成的活动，查看最近七天的活动时长。
- **经期**：记录实际开始和结束日期，按月浏览，不预测未来日期。
- **设置**：切换浅色与深色模式、导出 JSON、清空记录。演示模式不会修改个人数据。

## 本地运行

在项目目录中启动任意静态 HTTP 服务。例如，已安装 Python 3 时：

```sh
python -m http.server 5173
```

打开 `http://localhost:5173/`。要查看和截图一致的效果，选择「设置 → 打开演示数据」，或访问 `http://localhost:5173/?demo=1#home`。

## GitHub Pages

仓库包含静态站点部署工作流。若要启用，打开 **Settings → Pages → Build and deployment**，将 **Source** 设为 **GitHub Actions**，然后运行 **Deploy static diary** 工作流。

数据不会跨设备同步；清除浏览器站点数据前建议先导出。应用仅用于个人记录，不提供医疗建议。
