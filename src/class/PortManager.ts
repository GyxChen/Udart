import { PortConfig } from "../types/udart";
import { ExchangeEnum, LogFromEnum } from "../enums/udart";
import message from "../utils/message";

type DataPackage =  {
  /**
   * 消息内容
   */
  data:ArrayBuffer,
  /**
   * 消息来源
   */
  from:LogFromEnum
}

class PortManager {
  //单实例类,私有static表示只能再类方法调用
  private static instance:PortManager|null = null;

  private portConfig:PortConfig|null = null;

  //数据接收拦截器
  private receiveInterceptor:((pkg:DataPackage)=>DataPackage) | null = null;

  //回传数据的订阅者
  private dataSubscribes:{
    cb:Function,
    context:any
  }[] = [];
  constructor(portConfig:PortConfig){
    this.portConfig = portConfig;
    setTimeout(() => {
      console.log(this.portConfig)
    }, 5000);
  }

  /**
   * 订阅消息, 消息内容包括发送和接受
   * @param cb 回调函数
   * @param context 回调函数上下文
   */
  public onDataReceive(cb:(data:DataPackage)=>void,context:any){
    if(!PortManager.instance) throw new Error("未实例化");
    PortManager.instance.offDataReceive(context);//做限制 , 一个环境只能绑定一个监听
    PortManager.instance.dataSubscribes.push({cb,context});
  }
  /** 
   * 取消订阅消息
   * @param context 回调函数上下文
   */
  public offDataReceive(context:any){
    if(!PortManager.instance) throw new Error("未实例化");
    PortManager.instance.dataSubscribes = PortManager.instance.dataSubscribes.filter(item=>{
      return item.context != context;
    })
  }

  /**
   * 打开串口,同时开始监听数据
   * @returns Promise
   */
  public openPort(){
    if(!PortManager.instance) throw new Error("未实例化");
    return window.ipcRenderer.invoke("openPort",JSON.stringify(PortManager.instance.portConfig))
      .then(()=>{
        //打开数据监听
        window.ipcRenderer.on("portReceiveData",(e,params)=>{
          let pkg:DataPackage = {
            from:LogFromEnum.receive,
            data:params
          }
          if(this.receiveInterceptor){
            let processedPkg = this.receiveInterceptor(pkg);
            //数据校验
            if(!processedPkg || !processedPkg.from || !processedPkg.data) processedPkg = pkg;
          }
          PortManager.instance?.notify<DataPackage>(pkg)
        });
        //监听端口是否被关闭
        window.ipcRenderer.on("portClose",()=>{
          if(!PortManager.instance || !PortManager.instance.portConfig) return;
          PortManager.instance.portConfig.isOpen = false;
          window.ipcRenderer.removeAllListeners("portReceiveData");
          window.ipcRenderer.removeAllListeners("portClose");
        })
      })
  }
  private notify<T>(data:T){
    PortManager.instance?.dataSubscribes.forEach(item=>item.cb(data));
  }
  /**
   * 关闭串口
   * @returns 
   */
  public closePort(){
    if(!PortManager.instance) throw new Error("未实例化");
    window.ipcRenderer.removeAllListeners("portReceiveData");
    window.ipcRenderer.removeAllListeners("portClose");
    return window.ipcRenderer.invoke("closePort");
  }
  
  /**
   * 数据写入串口
   * @param data 
   * @returns 
   */
  public write(data:ArrayBuffer){
    if(!PortManager.instance?.portConfig?.isOpen) {
      message.error("串口未打开");
      throw new Error("串口未打开");
    }
    PortManager.instance?.notify<DataPackage>({
      from:LogFromEnum.send,
      data:data
    })
    return window.ipcRenderer.invoke("portWriteData",new Uint8Array(data));
  }

  /**
   * 更新左侧控制台数据的展示形式
   * @param config 
   * @returns 
   */
  public setTerminalDataType(config: { sendType: ExchangeEnum; receiveType: ExchangeEnum; }){
    if(!PortManager.instance) throw new Error("未实例化");
    if(PortManager.instance.portConfig == null) return;
    const {sendType,receiveType} = PortManager.instance.portConfig as PortConfig;
    
    if(!ExchangeEnum[config.sendType]) config.sendType = sendType
    if(!ExchangeEnum[config.receiveType]) config.receiveType = receiveType
    PortManager.instance.portConfig.receiveType = config.receiveType;
    PortManager.instance.portConfig.sendType = config.sendType;
  }

  /**
   * 更新当前串口通信的波特率
   * @param baud 
   * @returns 
   */
  public updateBaud(baud:number){
    if(!PortManager.instance) throw new Error("未实例化");
    return window.ipcRenderer.invoke("updateBaud",baud).then(()=>{
      if(!PortManager.instance) throw new Error("未实例化");
      PortManager.instance.portConfig!.baud = baud;
    })
  }

  /**
   * 注册接收拦截器
   * @param fun 
   */
  public SetrReceiveInterceptor(fun: ((pkg: DataPackage) => DataPackage)| null){
    if(!PortManager.instance) throw new Error("未实例化");
    PortManager.instance.receiveInterceptor = fun;
  }
  /**
   * 移除接收拦截器
   */
  public removeReceiveInterceptor(){
    if(!PortManager.instance) throw new Error("未实例化");
    PortManager.instance.receiveInterceptor = null;
  }
  public static getInstance(portConfig?:PortConfig):PortManager{
    if(!PortManager.instance){
      if(!portConfig){
        throw new Error("portManger未实例化");
      }
      PortManager.instance = new PortManager(portConfig);
    }
    return PortManager.instance;
  }
}
export {
  PortManager
}
export type {
  DataPackage
}