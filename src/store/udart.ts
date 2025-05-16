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
        receiveType: ExchangeEnum.hex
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
        time: udartTools.getFormatTime(),
        timestamp: Date.now(),
        from: message.from,
        type: message.exchangeType
      })
    }
  },
})

export {

}