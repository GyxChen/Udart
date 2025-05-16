# 介绍
使用electron+vue3+ts生成桌面应用Udart为串口通信工具. 能够使用js脚本来完成串口读写等常用操作.
# 命令
`npm run dev` 开发

`npm run build` 编译

# 其他
electron空白模板由<a>https://github.com/electron-vite/electron-vite-vue.git提供</a>
# 接口介绍
脚本中,所有能用到的接口都由`api`对象暴露出来

## write
* 类型
    ```js
    function write(data:ArrayBuffer):void	
    ```
* 详细信息
	传入ArrayBuffer,写入到串口中
* 示例

    ```js
    const ab = new ArrayBuffer(8);
    api.write(ab);
    ```

## log

* 类型

    ```js
    function log(...args:any):void
    ```

* 详细信息

	打印数据到Log日志输出栏

* 示例

    ```js
    api.log("hello,world");
    ```

## dataReceive

* 类型

    ```js
    function dataReceive(callback:(data:DataPackage)=>void):void
    ```

* 详细介绍

	注册数据监听的回调函数

* 示例

    ```ts
    api.dataReceive(pkg=>{
        if(pkg.from == 0) api.log("接收到串口数据",api.ab2HexArr(pkg.data));
        else api.log("接收到串口工具数据",api.ab2HexArr(pkg.data));
    })
    ```

## updateBaud

* 类型

    ```ts
    function(baud:number)=>void;
    ```

* 详细介绍

	更新当前串口的波特率

# str2ab

* 类型

```
function (str:string):ArrayBuffer
```

* 详细介绍

​	字符串根据单字节码元转`ArrayBuffer`

## ab2str
* 类型
    ```ts
    function (ab:ArrayBuffer):string
    ```

* 详细介绍

  `ArrayBuffer` 根据单字节码元转字符串

## ab2HexArr

* 类型

  ```
  function (ab:ArrayBuffer):number[]
  ```

* 详细介绍

  ArrayBuffer 转 16位数据

* 示例

  ```ts
  // 创建 ArrayBuffer（4 个元素，每个占 1 字节）
  const buffer = new ArrayBuffer(4);
  // 通过 Uint8Array 操作 buffer
  const uint8Array = new Uint8Array(buffer);
  uint8Array.set([1, 2, 3, 4]); // 写入数据
  api.log(api.ab2HexArr(buffer));//输出为[1,2,3,4]
  ```

## setReceiveInterceptor

* 类型

```
function setReceiveInterceptor(fun:ReceiveInterceptorFunction):void
```

* 详细介绍

​	设置数据接收拦截器, 数据流转形式: `数据 -> 串口 -> 拦截器 -> 数据反馈到控制器,同时流转到dataReceive的订阅者中`

* 示例

  ```ts
  api.setReceiveInterceptor(pkg=>{
    const random = Math.random() * 10;
    if(random < 5){
      api.setTerminalDataType({
        receiveType:1,
        sendType:1
      })
    }else{
      api.setTerminalDataType({
        receiveType:0,
        sendType:0
      })
    }
    api.log("suc");
    return pkg;
  })
  ```

## setTerminalDataType

* 类型

```ts
function setTerminalDataType(config:TerminalDataType):void
```

* 详细介绍

  设置终端的接收和发送形式

* 示例

  ```
  api.setTerminalDataType({
    receiveType:0,
    sendType:0
  })
  ```

  

# 类型介绍

## DataPackage

* 类型

    ```ts
    DataPackage = type {
        //获得的数据
        data:ArrayBuffer,
        //数据来源,0 :表示串口->串口工具的数据 , 1 :串口工具 -> 串口的数据
        from:"0" | "1",
    }
    ```

## ReceiveInterceptorFunction

* 类型

    ```ts
    function ReceiveInterceptorFunction(pkg:DataPackage):DataPackage
    ```

## TerminalDataType

* 类型

  ```
  TerminalDataType = type {
  	sendType: 0 | 1 , // 0表示hex格式 , 1表示string格式
  	receType: 0 | 1 , // 同上
  }
  ```
  
  
