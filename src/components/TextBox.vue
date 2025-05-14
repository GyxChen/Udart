<template>
  <div class="tb-container">
    <div class="line" v-for="(line,index) in text" :key="index">
      <div class="index" style="margin-right:5px;">{{ index+1 }}</div>
      <div :class="`${isAutoWrap?'line-wrap':'line-pre'}`">{{ line }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { text = [] ,isAutoWrap=false} = defineProps<{ text: string[],isAutoWrap?:boolean }>();
</script>

<style scoped lang="scss">
.tb-container{
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background-color: #f3f3f3;
  overflow: scroll;
  .line{
    display: grid;
    grid-template-columns: 40px auto;
    align-items: start;
    text-align: start;
    gap:5px;
    .index{
      width: 40px;
      text-align: end;
      color: #ababab;
      user-select: none;
    }
    .line-wrap{
      word-break: break-all;
    }
    .line-pre{
      white-space: pre;
    }
  }
}
</style>