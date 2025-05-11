import { UdartApi } from "../types/udart";
import message from "../utils/message";
import { dataPackage, PortManager } from "./PortManager"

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
    //创建主窗口和文档片段的共享对象
    const api:UdartApi = {
      log:config.Log,
      write:(ab)=>this.config?.portManager.write(ab),
      dataReceive:(cb:(data:dataPackage)=>void)=>{
        this.config?.portManager.onDataReceive(cb,this.sandboxId);
      },
      updateBaud:this.config.portManager.updateBaud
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
    //清空api
    //@ts-ignore
    delete(window.udartApi);
  }
}
export {
  SandBox
}