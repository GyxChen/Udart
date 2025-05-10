<template>
  <div class="container">
    <div class="row">
      <el-select v-model="scirptInfo.name" placeholder="Select" size="default" style="width: 240px">
        <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-button style="margin-left:10px" @click="exec" v-if="!isRuning">执行</el-button>
      <el-button style="margin-left:10px" @click="stop" type="danger" v-else>结束</el-button>
      <el-button style="margin-left:10px" @click="()=>logs = []" type="warning">清空</el-button>
    </div>
    <div class="logbox">
      <div class="log" v-for="(log,index) in logs">{{ log }}</div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import { PortManager } from '../../class/PortManager';
import { SandBox } from '../../class/SandBox';

const options = [
  {
    value: 'xcm',
    label: 'xcm',
  },
]
const scirptInfo = ref({
  name:"xcm",
  isRunning:false
})

const isRuning = ref(false);
const logs = ref<string[]>([]);
const sandBox = ref<SandBox>();
async function exec(){
  sandBox.value = new SandBox({
    Log:(...args:any)=>logs.value.push(args.join(",")),
    portManager:PortManager.getInstance()
  });
  
  sandBox.value.run(`
    api.dataReceive((data)=>{
      console.log(data);
    });
  `);
  isRuning.value = true;
}
function stop(){
  sandBox.value?.stop();
  isRuning.value = false;
}
</script>

<style lang="scss" scoped>
.container{
  display: flex;
  flex-direction: column;
  height: 100%;
}
.row {
  display: flex;
  padding: 10px;
}

.logbox {
  flex:1;
  padding:10px;
  .log{
    box-sizing: border-box;
    padding:5px;
    width: 100%;
    display: flex;
    &:nth-child(2n+1){
      background-color: #efefef;
    }
  }
}
</style>