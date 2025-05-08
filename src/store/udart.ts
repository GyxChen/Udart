import { defineStore } from "pinia"
import { Log, PortConfig } from "../types/udart"
import { ExchangeEnum, LogFromEnum } from "../enums/udart"
import udartTools from "../utils/udartTools"



export const useUdartStore = defineStore('udart', {
  state: ():{
    curPort:PortConfig,
    logs:Log[]
  } => {
    return {
      curPort:{
        path: "",
        baud: 9600,
        isOpen: false,
        isOpening: false,
        sendType: ExchangeEnum.hex,
        receviceType: ExchangeEnum.hex
      },
      logs:[]
    }
  },
  getters: {

  },
  actions: {
    pushLog(message:{
      data:ArrayBuffer,
      exchangeType:ExchangeEnum,
      from:LogFromEnum
    }){
      if(this.logs.length >= 1000){
        this.logs.shift();
      }
      this.logs.push({
        raw: message.data,
        msg: udartTools.parse(message.data, message.exchangeType) || '',
        time: getFormatTime(),
        timestamp: Date.now(),
        from: message.from,
        type: message.exchangeType
      })
    }
  },
})
/**
 * 获得时间,返回格式为:YYYY-MM-DD-SS.XXX
 * @returns 
 */
function getFormatTime() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const milliseconds = String(now.getMilliseconds()).padStart(3, '0');

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${milliseconds}`;
}
export {

}