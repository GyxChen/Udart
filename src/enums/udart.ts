//日志来源
enum LogFromEnum {
  send = 0, //上位机发送的消息
  receive = 1 //上位机接收的消息
}
//数据接收和发送的方式
enum ExchangeEnum {
  hex = 0,
  string = 1
}
export {
  LogFromEnum,
  ExchangeEnum
}