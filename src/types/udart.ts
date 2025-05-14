import { DataPackage } from "../class/PortManager"
import { ExchangeEnum, LogFromEnum } from "../enums/udart"

type PortConfig = {
  path: string,
  baud: number,
  isOpen: boolean,
  isOpening:boolean,
  sendType:ExchangeEnum,
  receiveType:ExchangeEnum
}

type Log = {
  raw:ArrayBuffer
  msg:string,
  time:string, //格式化时间
  timestamp:number,
  type:ExchangeEnum,
  /**
   * 0表示
   */
  from:LogFromEnum
}

type UdartApi = {
  log:(...args:any)=>void,
  write:(ab:ArrayBuffer)=>void,
  dataReceive:(cb:(data:DataPackage)=>void)=>void
  updateBaud:(baud:number)=>void,
  /**
   * 设置左侧控制台的数据打印形式
   * @param config 
   * @returns 
   */
  setTerminalDataType:(config:{sendType:ExchangeEnum,receiveType:ExchangeEnum})=>void,
  /**
   * 数据接收拦截器,端口接收到数据后,数据先经过拦截器,在发布给所有订阅者
   * @param pkg 
   * @returns 
   */
  setReceiveInterceptor:(fun:(pkg:DataPackage)=>DataPackage)=>void,
  str2ab:(str:string)=>ArrayBuffer,
  ab2str:(ab:ArrayBuffer)=>string,
  ab2HexArr:(ab:ArrayBuffer)=>number[],
  [propName:string]:any,
}
export type{
  PortConfig,
  Log,
  UdartApi
}