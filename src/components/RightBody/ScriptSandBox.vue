<template>
  <div class="container">
    <div class="row">
      <el-select v-model="scirptInfo.name" placeholder="Select" size="default" style="width: 240px">
        <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-button style="margin-left:10px" @click="exec">执行</el-button>
    </div>
    <div class="logbox">

    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import { PortManager } from '../../class/PortManager';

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

async function exec(){
  const scirpt = await import(`../../scripts/${scirptInfo.value.name}`);
  scirpt.run({
    console:(...args)=>console.log(args),
    portManager:PortManager.getInstance()
  });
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
}
</style>