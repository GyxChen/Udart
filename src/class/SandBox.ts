import { PortManager } from "./PortManager"

/**
 * 承担哪些功能?
 * 1.创建运行环境 , 将需要的api暴露给globalThis,并在结束运行后,关掉所有监听事件
 */
type SandBoxConfig = {
  Log:Function,
  portManager:PortManager,
  script:string
}
type ApiType = {
  Log:Function, //打印信息
  dataRecevice:Function, //监听信息
  writeData:Function, //写信息
}
class SandBox{
  public config:SandBoxConfig|null = null;
  //暴露给脚本的Api接口
  private Api:ApiType|null = null;
  //运行方法
  public exec:Function|null = null;
  constructor(config:SandBoxConfig){
    this.config = config;
    this.Api = {
      Log:config.Log,
      dataRecevice:config.portManager.onDataReceive,
      writeData:config.portManager.write
    }
    this.exec = new Function('Api',config.script);
    this.exec.bind(this);
  }
  destructor(){
    this.config?.portManager.offDataReceive(this);
  }
}