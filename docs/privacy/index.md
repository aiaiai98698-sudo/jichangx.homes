---
title: 隐私政策与本地数据存储说明｜选机场 XuanJichang
shortTitle: 隐私政策
description: 说明选机场的零后端收集架构：仅使用浏览器 localStorage 保存购买前核查清单勾选、取舍收藏与本地搜索历史，不收集任何账户密码或私人订阅链接。
schemaType: Article
datePublished: "2026-12-11"
dateModified: "2026-12-11"
---

# 隐私政策与本地数据存储说明

> **Answer-First 说明：** 选机场是一个纯静态构建的消费知识与工具门户：**无用户注册系统、无后端数据库追踪、不要求也不接收您的任何机场订阅链接、账号密码、支付凭据或个人身份信息**。

## 浏览器本地存储（`localStorage`）使用清单
本站仅在以下三个客户端交互功能中出于用户体验便利读写您的本地浏览器存储，您可以随时通过功能页上的按钮或浏览器设置一键清空，数据绝不会上传至任何服务器：
1. **X-Checklist 购买前核查清单**（键值 `xj_prepurchase_checklist_v1`）：仅记录已勾选的核查项目编号（如 `c01`、`c03`），不含任何品牌账号信息。
2. **X-Tradeoff 取舍专题收藏**（键值 `xj_tradeoff_bookmarks_v1`）：仅记录您收藏对比的专题卡片 ID。
3. **Pagefind 站内搜索历史**（键值 `xj_pagefind_history_v1`）：仅保存您最近在本站检索框输入的最多 8 个词条，页面提供即时「清除历史」按钮。

## 第三方外链说明
当您点击商业推广入口、开源客户端 GitHub 仓库或 AI 工具官网时，您将离开 `jichangx.homes`。目标网站的数据收集与 Cookie 政策受各自独立隐私声明管辖。
