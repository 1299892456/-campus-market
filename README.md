campus-market - 校园二手市场项目
这是一个前后端分离的校园二手交易平台，支持用户注册登录、短信验证、商品发布与交易等核心功能。
🛠️ 技术栈
表格
层级	技术选型
后端	FastAPI + Python 3.12
前端	React + Vite
短信服务	阿里云短信
数据库	JSON 文件存储（开发阶段）
✨ 核心功能
用户系统：支持手机号注册、短信验证码登录
商品管理：发布、浏览、删除二手商品
安全验证：阿里云短信接口，保障登录安全
跨域支持：前后端跨域配置，开发环境可直接调用接口
🚀 快速启动
1. 后端服务
bash
运行
# 进入后端目录
cd campus-market/backend/app

# 启动服务
uvicorn main:app --reload
服务启动后，访问地址：http://127.0.0.1:8000
2. 前端项目
bash
运行
# 进入前端目录
cd campus-market/frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
前端启动后，访问地址：http://localhost:5173
📁 项目结构
plaintext
campus-market/
├── backend/         # 后端服务
│   └── app/
│       ├── main.py       # 主程序入口
│       └── data.json     # 用户与商品数据存储
├── frontend/        # 前端项目
├── .gitignore       # Git 忽略配置
└── README.md        # 项目说明文档
📝 说明
本项目为校园二手交易场景的原型实现，适合课程设计、个人练手
阿里云短信服务已配置测试模板，实际部署请替换为自己的密钥
后续可扩展：商品搜索、交易聊天、订单管理等功能