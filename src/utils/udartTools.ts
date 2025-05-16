import { ExchangeEnum } from "../enums/udart";
import message from "./message";
function str2ab(str:string){
  const ab = new ArrayBuffer(str.length);
  const u8Arr = new Uint8Array(ab);
  for(let i = 0; i < u8Arr.length; i ++){
    u8Arr[i] = str.charCodeAt(i);
  }
  return ab;
}
function hexstr2ab(str:string){
  str = str.trim().replaceAll(' ','');
  if(!/(?=^)[A-Za-z0-9]+(?<=$)/.test(str)) return message.error("发送失败,内容非法!");
  if(str.length % 2) return message.error("hex每个字节应有两位,注意检查!");
  const ab = new ArrayBuffer(str.length / 2);
  const u8Arr = new Uint8Array(ab);
  for(let i = 0; i < u8Arr.length; i ++){
    u8Arr[i] = parseInt(`${str[i * 2] + str[i * 2 + 1]}`,16);
  }
  return ab;
}
function ab2str(ab:ArrayBuffer){
  if(!ab) return "";
  let str = "";
  const u8Arr = new Uint8Array(ab);
  for(let i = 0; i < u8Arr.length; i ++){
    str += String.fromCharCode(u8Arr[i]);
  }
  return str;
}
function ab2HexString(ab:ArrayBuffer){
  if(!ab) return "";
  let str = "";
  const u8Arr = new Uint8Array(ab);
  for(let i = 0; i < u8Arr.length; i ++){
    str += `${u8Arr[i].toString(16).padStart(2,'0').toUpperCase()}`+ (i != u8Arr.length - 1 ? ' ' : '');
  }
  return str;
}
function ab2HexArr(ab:ArrayBuffer){
  if(!ab) return [];
  let hexArray = [];
  const u8Arr = new Uint8Array(ab);
  for(let i = 0; i < u8Arr.length; i ++){
    hexArray.push(u8Arr[i]);
  }
  return hexArray;
}
function parse(data:ArrayBuffer,exchangeType:ExchangeEnum){
  if(ExchangeEnum.hex == exchangeType){
    return ab2HexString(data);
  }else if(ExchangeEnum.string == exchangeType){
    return ab2str(data);
  }else {
    return "";
  }
}
/**
 * 获得时间,返回格式为:YYYY-MM-DD-SS.XXX
 * @returns 
 */
function getFormatTime(isOnlyTime=false) {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const milliseconds = String(now.getMilliseconds()).padStart(3, '0');
  if(isOnlyTime) return `${hours}:${minutes}:${seconds}.${milliseconds}`;
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${milliseconds}`;
}
export default{
  str2ab,
  hexstr2ab,
  ab2HexString,
  ab2HexArr,
  ab2str,
  parse,
  getFormatTime
}