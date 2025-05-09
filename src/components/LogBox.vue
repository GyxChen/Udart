<template>
  <div class="log-container" ref="scrollDiv">
    <div class="log" v-for="(log,index) in logs" :key="index">
      <div>
        {{ log.time }}
        <el-icon>
          <Right v-if="LogFromEnum.send == log.from"/>
          <Back v-else/>
        </el-icon>
      </div>
      <div :style="`color:${log.type == ExchangeEnum.hex ? '#a6d727':'#c32672'}`">{{ log.msg }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useUdartStore } from '../store/udart';
import { ExchangeEnum, LogFromEnum } from '../enums/udart';
import { nextTick, ref, watch, watchEffect } from 'vue';

const udartStore = useUdartStore();
const {logs} = storeToRefs(udartStore);

const scrollDiv = ref(null);
watch(()=>logs.value.length,()=>{
  if(!scrollDiv.value) return;
  const div = scrollDiv.value as any;
  nextTick(()=>{
    div.scrollTo({ top: div.scrollHeight, behavior: 'smooth' })
  })
})
</script>

<style scoped lang="scss">
.log-container{
  overflow-y: overlay;
  box-sizing: border-box;
  width: calc(100% - 20px);
  height: calc(100% - 20px);
  margin:10px;
  .log{
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }
}


</style>