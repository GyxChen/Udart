<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { RefreshRight } from '@element-plus/icons-vue'
import message from "../utils/message";
import { useUdartStore } from "../store/udart";
import { storeToRefs } from "pinia";
import { ExchangeEnum, LogFromEnum } from "../enums/udart";
import { DataPackage, PortManager } from "../class/PortManager";
import udartTools from "../utils/udartTools";
type IPort = {
  friendlyName: string;
  path: string;
};
const ports = ref<IPort[]>();
const inputValue = ref("");
const udartStore = useUdartStore();
const {curPort,logs} = storeToRefs(udartStore);

//这里写的啰嗦了一点,主要是为了解决el-checkbox的checked属性只能初始化时生效
const isReceiveStr = ref(false);
const isSendStr = ref(false);
watch(isReceiveStr,(isReceiveStr)=>{
  const newType = isReceiveStr ? ExchangeEnum.string : ExchangeEnum.hex; 
  if(curPort.value.receiveType == newType) return;
  curPort.value.receiveType = newType;
})
watch(isSendStr,(isSendStr)=>{
  const newType = isSendStr ? ExchangeEnum.string : ExchangeEnum.hex; 
  if(curPort.value.sendType == newType) return;
  curPort.value.sendType = newType;
})
watch([()=>curPort.value.receiveType,()=>curPort.value.sendType],([receiveType,sendType])=>{
  const _isReceiveStr = receiveType == ExchangeEnum.string;
  const _isSendStr = sendType == ExchangeEnum.string;
  console.log(receiveType,sendType)
  if(isReceiveStr.value != _isReceiveStr) isReceiveStr.value = _isReceiveStr;
  if(isSendStr.value != _isSendStr) isSendStr.value = _isSendStr;
})
onMounted(()=>{
  refresh();
})
//刷新串口信息
function refresh() {
  window.ipcRenderer.invoke("refreshPorts").then((ps) => {
    ports.value = ps;
  });
}
//打开串口
function open(){
  curPort.value.isOpening = true;
  PortManager.getInstance().openPort().then(()=>{
    curPort.value.isOpen = true;
  }).catch(()=>{
    message.error("串口打开失败");
  }).finally(()=>{
    curPort.value.isOpening = false;
  })
  
}
function listenData(pkg:DataPackage){
  udartStore.pushLog({
      data: pkg.data,
      exchangeType: curPort.value.receiveType,
      from: pkg.from
    });
}
//关闭串口
function close(){
  PortManager.getInstance().closePort().then(()=>{
    curPort.value.isOpen = false;
  }).catch(()=>{
    message.error("串口关闭失败")
  })
}
function onCurPortChange(path:string){
  if(curPort.value.isOpen) return message.warn("port已打开,无法更改");
  curPort.value.path = path;
}
/**
 * 切换baud
 * @param baud baud参数
 */
function onBaudChange(baud:number){
  curPort.value.baud = baud;
  if(curPort.value.isOpen) {
    PortManager.getInstance().updateBaud(baud);
  }
}
onMounted(()=>{
  PortManager.getInstance().onDataReceive(listenData,"BottomBar"); //Vue3没有上下文,用组件名代替
});
onBeforeUnmount(()=>{
  PortManager.getInstance().offDataReceive("BottomBar");
});
function sendData(){
  if(curPort.value.sendType == ExchangeEnum.string){
    PortManager.getInstance().write(udartTools.str2ab(inputValue.value)).catch((e)=>console.error(e));
  }else if(curPort.value.sendType == ExchangeEnum.hex){
    const ab = udartTools.hexstr2ab(inputValue.value);
    if(!ab) return;
    PortManager.getInstance().write(ab).catch((e)=>console.error(e));
  }
}
</script>

<template>
  <div class="container">
    <!-- 第一行 -->
    <div class="row flexwrap">
      <div>端口列表:</div>
      <el-dropdown size="large" split-button type="default">
        {{ curPort.path || '请选择' }}
        <template #dropdown>
          <el-dropdown-menu>
            <div class="port-list-item" v-for="item in ports" :key="item.path" @click="() => onCurPortChange(item.path)">
              {{ item.friendlyName }}
            </div>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <el-button @click="refresh" circle :icon="RefreshRight" />

      <div>波特率:</div>
      <el-dropdown size="large" split-button type="default">
        {{ curPort.baud || '请选择' }}
        <template #dropdown>
          <el-dropdown-menu>
            <div class="port-list-item" @click="()=>onBaudChange(9600)">
              {{ 9600 }}
            </div>
            <div class="port-list-item" @click="()=>onBaudChange(115200)">
              {{ 115200 }}
            </div>
          </el-dropdown-menu>
        </template>
      </el-dropdown>

      <el-button style="width: 80px;" v-show="!curPort.isOpen" @click="open" :loading="curPort.isOpening" type="primary">打开</el-button>
      <el-button style="width: 80px;margin-left:0" type="danger" v-show="curPort.isOpen" @click="close">关闭</el-button>
      <el-button type="info" @click="()=>logs=[]">清空日志</el-button>
      <div class="checks">
        <el-checkbox v-model="isReceiveStr" label="接收字符" size="large" />
        <el-checkbox v-model="isSendStr" label="发送字符" size="large" />
      </div>
    </div>
    <div class="row">
      <div class="input">
        <el-input v-model="inputValue" :rows="2" type="textarea" placeholder="请输入" resize="none"/>
      </div>
      <el-button style="height: 100%;" type="default" @click="sendData">发送</el-button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.container{
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.row{
  display: flex;
  align-items: center;
  gap: 5px;
  &:nth-child(n+2){
    margin-top: 10px;
  }
  .input{
    width: 100%;
  }
}
.flexwrap{
  flex-wrap: wrap;
}
.port-list-item{
  cursor: pointer;
  user-select: none;
  height: 30px;
  overflow: hidden;
  line-height: 30px;
  padding:0 10px;
  &:hover{
    background-color: #efefef;
  }
}
.checks{
  margin-left:10px;
  .el-checkbox{
    margin-right:10px;
  }
}
</style>
