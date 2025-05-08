import { ExchangeEnum, LogFromEnum } from "../enums/udart"

type PortConfig = {
  path: string,
  baud: number,
  isOpen: boolean,
  isOpening:boolean,
  sendType:ExchangeEnum,
  receviceType:ExchangeEnum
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
export type{
  PortConfig,
  Log
}