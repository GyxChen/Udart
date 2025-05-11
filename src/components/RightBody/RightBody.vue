<template>
  <div class="container">
    <div class="nav">
      <el-menu
      :default-active="navIdx"
      class="el-menu-demo"
      mode="horizontal"
      @select="navChange"
    >

      <el-menu-item :index="index+''" v-for="(name,index) in navList">{{ name }}</el-menu-item>
    </el-menu>
    </div>
    <div class="body">
      <ScriptSandBox v-if="navIdx == '1'"></ScriptSandBox>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import ScriptSandBox from './ScriptSandBox.vue';

const navList = ref([
 "快捷发送","脚本", 
]);
const navIdx = ref("0");
function navChange(key:string) {
  navIdx.value = key
}
</script>

<style scoped lang="scss">
.container{
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  .nav{
    height: 60px;
  }
  .body{
    flex:1;
    min-height: 0px;
    width: 100%;
  }
}
</style>