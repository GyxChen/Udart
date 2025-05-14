<script setup lang="ts">
import { onBeforeMount } from 'vue';
import BottomBar from './components/BottomBar.vue';
import LogBox from './components/LogBox.vue';
import { PortManager } from './class/PortManager';
import { useUdartStore } from './store/udart';
import RightBody from './components/RightBody/RightBody.vue';
import { storeToRefs } from 'pinia';

onBeforeMount(()=>{
  //初始化PortManager单例,这里将ref的value传入,使得portManager双向绑定Store中的curPort
  PortManager.getInstance(storeToRefs(useUdartStore()).curPort.value);
})
</script>
<template>
  <div class="main-container">
    <div class="left">
      <div class="console">
        <LogBox></LogBox>
      </div>
      <div class="botton-bar">
        <BottomBar></BottomBar>
      </div>
    </div>
    <div class="right">
      <RightBody></RightBody>
    </div>
  </div>
</template>

<style scoped lang="scss">
div{
  box-sizing: border-box;
}
.main-container{
  // height: 800px;
  // width: 1200px;
  $border-size:1px;
  height: 100vh;
  width: 100vw;
  display: flex;
  .left{
    background-color: #fff;
    width: 70%;
    height: 100%;
    display: flex;
    flex-direction: column;  
    border:$border-size solid #ababab;
    .console{
      height: 80%;
      width: 100%;
      overflow: hidden;
      border-bottom:$border-size solid #ababab;
    }
    .botton-bar{
      flex:1;
      width: calc(100% - 20px);
      padding: 10px;
    }
  }
  .right{
    background-color: #fff;
    width: 30%;
    height: 100%;
    border:$border-size solid #ababab;
    border-left: none;
    display: flex;
  }
}
</style>
