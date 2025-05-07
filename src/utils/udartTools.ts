import { ExchangeEnum } from "../enums/udart";

function ab2str(ab:ArrayBuffer){
  if(!ab) return "";
  let str = "";
  const u8Arr = new Uint8Array(ab);
  for(let i = 0; i < u8Arr.length; i ++){
    str += str.charCodeAt(u8Arr[i]);
  }
  return str;
}
function ab2hex(ab:ArrayBuffer){
  if(!ab) return "";
  let str = "";
  const u8Arr = new Uint8Array(ab);
  for(let i = 0; i < u8Arr.length; i ++){
    str += `${u8Arr[i].toString(16).padStart(2,'0').toUpperCase()}`+ (i != u8Arr.length - 1 ? ' ' : '');
  }
  return str;
}
function parse(data:ArrayBuffer,exchangeType:ExchangeEnum){
  if(ExchangeEnum.hex == exchangeType){
    return ab2hex(data);
  }else if(ExchangeEnum.string == exchangeType){
    return ab2str(data);
  }else {
    return "";
  }
}
export default{
  ab2hex,
  ab2str,
  parse
}