<template>
  <div class="ssb-container">
    <div class="row">
      <el-select
        v-model="scirptInfo.name"
        placeholder="Select"
        size="default"
        style="width: 240px"
      >
        <el-option
          v-for="item in options"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
      <el-button
        style="margin-left: 10px"
        @click="exec"
        v-if="!scirptInfo.isRunning"
        >执行</el-button
      >
      <el-button style="margin-left: 10px" @click="stop" type="danger" v-else
        >结束</el-button
      >
    </div>
    <div class="row">
      <el-tooltip content="打开脚本文件夹">
        <el-button circle :icon="FolderOpened" @click="openScriptFolder" />
      </el-tooltip>
      <el-tooltip content="打开脚本编辑器">
        <el-button circle :icon="Edit" @click="openScirptFile" />
      </el-tooltip>
      <el-tooltip content="刷新文件夹和当前脚本">
        <el-button circle @click="refresh" icon="RefreshRight" />
      </el-tooltip>
      <el-tooltip content="清空日志">
        <el-button circle @click="() => (logs = [])" :icon="Delete" />
      </el-tooltip>
      <el-tooltip content="刷新并重新执行">
        <el-button circle @click="refreshAndRestart" :icon="Refresh" />
      </el-tooltip>
    </div>
    <div class="content">
      <TextBox v-if="scirptInfo.isRunning" :isAutoWrap="true" :text="logs"></TextBox>
      <TextBox v-else :text="scirptInfo.contentSplited"></TextBox>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { PortManager } from "../../class/PortManager";
import { SandBox } from "../../class/SandBox";
import message from "../../utils/message";
import TextBox from "../TextBox.vue";
import { FolderOpened,Edit,Delete,Refresh } from '@element-plus/icons-vue'
import udartTools from "../../utils/udartTools";
const dir = "./scripts";

const scirptInfo = ref({
  name: "",
  content: "",
  contentSplited:[],//文本分割成行的数据
  isRunning: false,
});

const options = ref<{ value: string; label: string }[]>([]);
const logs = ref<string[]>([]);
const sandBox = ref<SandBox>();
function openScirptFile(){
  if(!scirptInfo.value.name) return message.warn("未选择脚本文件");
  console.log(`scripts\\\\${scirptInfo.value.name}`)
  window.ipcRenderer.invoke("openScriptFile",`scripts\\${scirptInfo.value.name}`);
}
function openScriptFolder(){
  window.ipcRenderer.invoke("openFileExplorer",'scripts');
}
function refreshAndRestart(){
  stop();
  readFile().then(()=>{
    exec();
  })
}
/**
 * 刷新文件夹信息,刷新选中文本信息
 */
function refresh() {
  getFiles();
  readFile();
}
/**
 * 获取所有脚本
 */
function getFiles() {
  window.ipcRenderer
    .invoke("readDir", dir)
    .then((files) => {
      options.value = files.map((fileName: string) => {
        return { value: fileName, label: fileName };
      });
      // scirptInfo.value.name = options.value[0].value;
    })
    .catch(() => {
      message.error("路径打开失败");
    });
}
/**
 * 读取文件
 */
function readFile() {
  if (!scirptInfo.value.name) return Promise.reject();
  return window.ipcRenderer
    .invoke("readFile", `${dir}/${scirptInfo.value.name}`)
    .then((data) => {
      scirptInfo.value.contentSplited = data.split(/\r?\n/);
      scirptInfo.value.content = data;
    })
    .catch(() => {
      message.error("文件打开失败");
    });
}

async function exec() {
  sandBox.value = new SandBox({
    Log: (...args: any) => {
      const values:any[] = args.map((arg:any)=>{
        const type = Object.prototype.toString.call(arg);
        if(type == '[object Error]') return arg;
        if(type == '[object Object]') return JSON.stringify(arg);
        if(!arg) return 'undefined';
        if(arg == null) return 'null';
        return arg;
      })
      values.unshift("###"+udartTools.getFormatTime(true));
      values.push("");
      logs.value.push(...values);
    },
    portManager: PortManager.getInstance(),
  });

  sandBox.value.run(scirptInfo.value.content);
  scirptInfo.value.isRunning = true;
}
function stop() {
  sandBox.value?.stop();
  scirptInfo.value.isRunning = false;
}

onMounted(() => {
  getFiles();
});
onBeforeUnmount(()=>{
  stop();
});
watch(
  () => scirptInfo.value.name,
  () => {
    readFile();
  }
);
</script>

<style lang="scss" scoped>
.ssb-container {
  box-sizing: border-box;
  padding: 10px;
  display: flex;
  flex-direction: column;
  height: 100%;
  .row {
    display: flex;
    padding: 10px;
  }
  .content {
    height: 100%;
    min-height: 0px;
    .logbox {
      flex: 1;
      padding: 10px;

      .log {
        box-sizing: border-box;
        padding: 5px;
        width: 100%;
        display: flex;
      }
    }
  }
}
</style>
