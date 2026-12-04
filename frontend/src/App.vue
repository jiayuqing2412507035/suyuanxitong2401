<template>
  <el-container class="zhukuangjia">
    <!-- 左侧固定侧边栏 -->
    <el-aside class="zuocequ" width="236px">
      <Cebianlan />
    </el-aside>

    <!-- 右侧路由内容区：没有这个容器，右侧就会一直是空白 -->
    <el-container class="zhuneirong">
      <router-view v-slot="{ Component }">
        <transition name="sy-yemianqiehuan" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </el-container>
  </el-container>
</template>

<script setup>
import Cebianlan from './components/Cebianlan.vue';
</script>

<style scoped>
.zhukuangjia {
  height: 100vh;
  background: transparent;
}

.zuocequ {
  overflow: hidden;
  border-right: 1px solid rgba(255, 255, 255, 0.08);
  background: var(--sy-cebianlan-boli);
}

.zhuneirong {
  padding: 24px 28px;
  background: transparent;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}
</style>
