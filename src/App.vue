<script setup lang="ts">
import { storeToRefs } from 'pinia';
import BottomBar from './components/BottomBar.vue';
import { useUdartStore } from './store/udart';
import LogBox from './components/LogBox.vue';
const udartStore = useUdartStore();
const {curPort} = storeToRefs(udartStore);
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

    </div>
  </div>
</template>

<style scoped lang="scss">
.main-container{
  height: 800px;
  width: 1200px;
  display: flex;
  .left{
    width: 70%;
    height: 100%;
    display: flex;
    flex-direction: column;
    border:2px solid #efefef;
    border-radius: 10px;
    .console{
      height: 70%;
      width: 100%;
      overflow: hidden;
    }
    .botton-bar{
      height: 30%;
      width: calc(100% - 20px);
      padding: 10px;
      border-top:2px solid #efefef;
      border-radius: 10px;
    }
  }
  .right{
    width: 30%;
    height: 100%;
    border:2px solid #efefef;
    border-radius: 10px;
    border-left: none;
    display: flex;
  }
}
</style>
