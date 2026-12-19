---
title: "HomeProxy 下载与使用指南：sing-box路由代理、固件与架构｜clash梯子云"
shortTitle: "HomeProxy"
description: "HomeProxy 客户端档案：覆盖支持平台（OpenWrt/ImmortalWrt环境（具体固件需核实））、官方项目入口、sing-box路由代理、固件与架构、订阅兼容性核查与常见问题。"
category: 客户端档案
dataStatusLabel: 官方入口核查：2026-12-09
schemaType: TechArticle
updatedAt: 2026-12-19
faqs:
  - q: "所有OpenWrt路由器都支持HomeProxy吗？"
    a: "不能保证。应检查固件分支、CPU架构、依赖包及项目支持范围，先备份再进行合法网络管理。"
  - q: "HomeProxy官方下载入口在哪里？"
    a: "本次核对的项目或产品页为https://github.com/immortalwrt/homeproxy。应根据实际系统、架构及发行版选择相应入口，安装前核实发布者及文件完整性；本站不提供未经核实的镜像。"
  - q: "HomeProxy能使用所有机场套餐吗？"
    a: "不能保证。需要同时核对机场是否提供第三方订阅、具体套餐权限以及HomeProxy当前版本支持的格式和协议；仅有品牌宣传或同类软件支持记录时，应保留未知状态。"
---

# HomeProxy 客户端详解：sing-box路由代理、固件与架构

> **Answer-First 简介：** HomeProxy是面向OpenWrt/ImmortalWrt环境（具体固件需核实）的网络配置与连接管理软件档案。本文重点研究sing-box路由代理、固件与架构，并将软件功能与机场服务、实际套餐权益、订阅格式和具体版本条件分别说明。项目说明定位ImmortalWrt，明确ARM64/AMD64；不能将其描述为适配全部OpenWrt设备。

## 软件基础档案与官方入口

| 属性 | 资料核对结果 |
|---|---|
| 软件名称与 ID | HomeProxy（`homeproxy`） |
| 支持平台 | OpenWrt/ImmortalWrt环境（具体固件需核实） |
| 资料提及内核与格式 | sing-box / OpenWrt |
| 官方项目/产品入口 | [访问官方项目/商店页](https://github.com/immortalwrt/homeproxy) |
| 资料查阅日期 | 2026-12-09（具体版本与授权请安装前复核） |
| 同类比较对象 | PassWall2、Nikki |

## 核心功能事实与安装前核查

项目说明定位ImmortalWrt，明确ARM64/AMD64；不能将其描述为适配全部OpenWrt设备。

在安装并导入任何机场订阅前，建议完成以下 4 项安全与兼容性确认：

1. **核实官方发布渠道**：始终从上方官方 GitHub Release 或官方应用商店下载，切勿轻信搜索引擎广告中的第三方打包站或修改版客户端。
2. **核对芯片架构与最低系统版本**：区分 Windows x64/arm64、macOS Apple Silicon/Intel、Android arm64-v8a 或 OpenWrt 具体固件架构。
3. **区分软件能力与机场套餐权限**：HomeProxy 本身不提供节点，且机场是否提供通用订阅链接由具体套餐条款决定。
4. **隐私与订阅安全**：导入失败时可使用本站[故障诊断助手](/guide/diagnose/)本地排查，切勿将私人订阅 URL 发给陌生人或未知在线转换站。

## 常见问题（FAQ）

### 所有OpenWrt路由器都支持HomeProxy吗？

不能保证。应检查固件分支、CPU架构、依赖包及项目支持范围，先备份再进行合法网络管理。

### HomeProxy官方下载入口在哪里？

本次核对的项目或产品页为https://github.com/immortalwrt/homeproxy。应根据实际系统、架构及发行版选择相应入口，安装前核实发布者及文件完整性；本站不提供未经核实的镜像。

### HomeProxy能使用所有机场套餐吗？

不能保证。需要同时核对机场是否提供第三方订阅、具体套餐权限以及HomeProxy当前版本支持的格式和协议；仅有品牌宣传或同类软件支持记录时，应保留未知状态。

## 相关页面

- [返回 28 款客户端知识库](/clients/)
- [打开客户端兼容性查询工具](/clients/platform/)
- [光速云第三方 Clash / Shadowrocket 兼容核查](/brands/guangsuyun/)
