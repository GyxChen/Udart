import { ExchangeEnum } from "../enums/udart";
import { UdartApi } from "../types/udart";
import message from "../utils/message";
import udartTools from "../utils/udartTools";
import { DataPackage, PortManager } from "./PortManager"

/**
 * 承担哪些功能?
 * 1.创建运行环境 , 将需要的api暴露给globalThis,并在结束运行后,关掉所有监听事件
 */
type SandBoxConfig = {
  /**
   * 沙盒的日志打印接口
   */
  Log:(...args:any)=>void,
  portManager:PortManager,
}
class SandBox{
  public sandboxId:Symbol|null = null;
  public config:SandBoxConfig|null = null;
  private iframe:HTMLIFrameElement|null  = null;
  constructor(config:SandBoxConfig){
    this.config = config;
    this.sandboxId = Symbol();
    //创建文档片段
    this.iframe = document.createElement('iframe');
    this.iframe.style.display = "none";
    document.body.append(this.iframe);
    const safeCall = (fn:Function)=>{
      return (data:any)=>{
        try {
          return fn(data);
        } catch (error) {
          this.config?.Log(error);
        }
      }
    }
    //初始化接口 !!!注意: 能够注册回调的方法,需要包装trycatch
    const api:UdartApi = {
      log: config.Log,
      write: (ab) => this.config?.portManager.write(ab),
      dataReceive: (cb: (data: DataPackage) => void) => {
        cb = safeCall(cb);
        try {
          this.config?.portManager.onDataReceive(cb, this.sandboxId);
        } catch (error) {
          api.log(error)
        }
      },
      updateBaud: (baud:number)=>{
        this.config?.Log("切换baud",baud);
        this.config?.portManager.updateBaud(baud);
      },
      setTerminalDataType: this.config.portManager.setTerminalDataType,
      setReceiveInterceptor:(fn)=>this.config?.portManager.SetrReceiveInterceptor(safeCall(fn)),
      str2ab:udartTools.str2ab,
      ab2str:udartTools.ab2str,
      ab2HexArr:udartTools.ab2HexArr,
    }
    //@ts-ignore
    window['udartApi'] = api;
  }
  public run(code:string){
    code = `
      const api = window.parent.udartApi;
      window.onerror = (e)=>api.log(e);
      try{
        ${code}
      }catch(err){
        api.log(err)
      }
    `
    try {
      (this.iframe?.contentWindow as any).eval(code);
    } catch (e) {
      console.error(e);
      message.error("沙盒执行失败");
    }
  }
  public stop(){
    this.destructor();
  }
  private destructor(){
    //删除文档碎片
    this.iframe?.remove();
    //清空监听
    this.config?.portManager.offDataReceive(this.sandboxId);
    this.config?.portManager.removeReceiveInterceptor();
    //清空api
    //@ts-ignore
    delete(window.udartApi);
  }
}
export {
  SandBox
}