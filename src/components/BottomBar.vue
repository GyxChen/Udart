<script setup lang="ts">
import { onMounted, ref } from "vue";
import { RefreshRight } from '@element-plus/icons-vue'
import message from "../utils/message";
import { portConfig } from "../types/udart";
import { useUdartStore } from "../store/udart";
import { storeToRefs } from "pinia";
import { LogFromEnum } from "../enums/udart";
type IPort = {
  friendlyName: string;
  path: string;
};
const ports = ref<IPort[]>();
const udartStore = useUdartStore();
const {curPort,logs} = storeToRefs(udartStore);
onMounted(()=>{
  refresh();
})
//监听串口信息
function listenData(){
  window.ipcRenderer.on("portReceiveData",(e,params)=>{
    udartStore.pushLog({
      data: params,
      exchangeType: curPort.value.receviceType,
      from: LogFromEnum.receive
    });
  });
}
//刷新串口信息
function refresh() {
  window.ipcRenderer.invoke("refreshPorts").then((ps) => {
    ports.value = ps;
  });
}
//打开串口
function open(){
  curPort.value.isOpening = true;
  window.ipcRenderer.invoke("openPort",JSON.stringify(curPort.value)).then(()=>{
    curPort.value.isOpen = true;
    listenData();//打开成功
  }).catch(()=>{
    message.error("串口打开失败");
  }).finally(()=>{
    curPort.value.isOpening = false;
  })
}
//关闭串口
function close(){
  window.ipcRenderer.invoke("closePort").then(()=>{
    curPort.value.isOpen = false;
  }).catch(()=>{
    message.error("串口关闭失败")
  })
}
</script>

<template>
  <div class="container">
    <!-- 第一行 -->
    <div class="row">
      <div>端口列表:</div>
      <el-dropdown size="large" split-button type="default">
        {{ curPort.path || '请选择' }}
        <template #dropdown>
          <el-dropdown-menu>
            <div class="port-list-item" v-for="item in ports" :key="item.path" @click="() => curPort.path = item.path">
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
            <div class="port-list-item" @click="()=>curPort.baud = 9600">
              {{ 9600 }}
            </div>
            <div class="port-list-item" @click="()=>curPort.baud = 115200">
              {{ 115200 }}
            </div>
          </el-dropdown-menu>
        </template>
      </el-dropdown>

      <el-button v-show="!curPort.isOpen" @click="open" :loading="curPort.isOpening" type="primary">打开</el-button>
      <el-button type="danger" v-show="curPort.isOpen" @click="close">关闭</el-button>
      <el-button type="info" @click="()=>logs=[]">清空日志</el-button>
      <div class="checks">
        <el-checkbox v-model="checked1" label="接收HEX" size="large" />
        <el-checkbox v-model="checked1" label="发送HEX" size="large" />
      </div>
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
  gap: 10px;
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
  display: flex;
}
</style>
