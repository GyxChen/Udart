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
      <el-button
        style="margin-left: 10px"
        @click="() => (logs = [])"
        type="warning"
        >清空</el-button
      >
      <el-button style="margin-left: 10px" @click="refresh" type="primary"
        >刷新</el-button
      >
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

function refresh() {
  getFiles();
  readFile();
}
function getFiles() {
  window.ipcRenderer
    .invoke("readDir", dir)
    .then((files) => {
      options.value = files.map((fileName: string) => {
        return { value: fileName, label: fileName };
      });
    })
    .catch(() => {
      message.error("路径打开失败");
    });
}

function readFile() {
  if (!scirptInfo.value.name) return;
  window.ipcRenderer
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
    Log: (...args: any) => logs.value.push(args.join(",")),
    portManager: PortManager.getInstance(),
  });

  sandBox.value.run(scirptInfo.value.content);
  scirptInfo.value.isRunning = true;
}
function stop() {
  sandBox.value?.stop();
  scirptInfo.value.isRunning = false;
  console.warn(PortManager.getInstance());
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
    overflow-y: scroll;
    background-color: #f3f3f3;
    .script {

    }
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
