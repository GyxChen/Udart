## 介绍
使用electron+vue3+ts生成桌面应用Udart为串口通信工具. 能够使用js脚本来完成串口读写等常用操作.
## 命令
npm run dev 开发
npm run build 编译
## 其他
electron空白模板由https://github.com/electron-vite/electron-vite-vue.git提供

# 接口介绍
脚本中,所有能用到的接口都由`api`对象暴露出来
## write
* 类型
```js
function write(data:ArrayBuffer):void
```