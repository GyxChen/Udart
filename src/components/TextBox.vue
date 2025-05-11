<template>
  <div class="tb-container">
    <div class="line" v-for="(line,index) in text" :key="index">
      <div class="index" style="margin-right:5px;">{{ index+1 }}</div>
      <div :class="`line-${isAutoWrap?'prewrap':'pre'}`">{{ line }}</div>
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
  .line{
    .index{
      width: 20px;
      text-align: end;
      color: #ababab;
      user-select: none;
    }
    .line-pre{
      white-space: pre;
    }
    .line-prewrap{
      white-space: pre-wrap;
    }
    display: flex;
    text-align: start;
  }
}
</style>