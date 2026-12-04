<template>
  <aside class="cebianlan">
    <!-- 顶部品牌区 -->
    <div class="dingbulogo">
      <img src="/pic2.png" alt="三亚学院" class="logotupian" />
      <div class="logowenben">
        <div class="logobiaoti">自贸港跨境溯源链</div>
        <div class="logofubiaoti">区块链存证与多方协同台</div>
      </div>
    </div>

    <!-- 导航菜单：router 模式，index 直接写路由路径 -->
    <el-menu class="caidanzu" :default-active="dangqianLuyou" router>
      <el-menu-item index="/jiankong">
        <el-icon>
          <Monitor />
        </el-icon>
        <span>联盟链节点监控</span>
      </el-menu-item>

      <el-menu-item index="/luru">
        <el-icon>
          <EditPen />
        </el-icon>
        <span>跨境流转与存证</span>
      </el-menu-item>

      <el-menu-item index="/chaxun">
        <el-icon>
          <Search />
        </el-icon>
        <span>扫码溯源与验真</span>
      </el-menu-item>
    </el-menu>

    <!-- 底部：全网刷新 -->
    <div class="dibu-shuaxinqu">
      <el-button
        class="shuaxinquanwang-anniu"
        size="small"
        :loading="syQuanwangShuaxinZhong"
        @click="shuaxinQuanwang"
      >
        刷新全网状态
      </el-button>
    </div>

    <!-- 底部状态条 -->
    <button class="dibuzhuangtai" type="button" @click="shuaxinQuanwang">
      <span class="zhuangtaidian" :class="syQuanwangShuaxinZhong ? 'lixian' : 'zaixian'"></span>
      <span>{{ syQuanwangShuaxinZhong ? '正在刷新全网状态…' : '三节点联盟链 · 运行中' }}</span>
    </button>
  </aside>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { syQuanwangShuaxinZhong, syChufaQuanwangShuaxin } from '../gongju/syShuaxinTongzhi.js';

const luyou = useRoute();

// 当前路径，用于菜单高亮
const dangqianLuyou = computed(() => luyou.path);

// 点击刷新：把全局信号 +1，监控页监听到后会重新拉取节点状态
function shuaxinQuanwang() {
  syChufaQuanwangShuaxin();
}
</script>

<style scoped>
.cebianlan {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: transparent;
  color: #ffffff;
}

.dingbulogo {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 18px 16px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logotupian {
  width: 34px;
  height: 40px;
  object-fit: contain;
  flex-shrink: 0;
}

.logowenben {
  min-width: 0;
}

.logobiaoti {
  font-size: 15px;
  line-height: 1.3;
  font-weight: 600;
  color: #ffffff;
  white-space: nowrap;
}

.logofubiaoti {
  margin-top: 3px;
  font-size: 12px;
  line-height: 1.3;
  color: #9cb2c9;
  white-space: nowrap;
}

.caidanzu {
  flex: 1;
  padding: 10px;
  border-right: none;
  background-color: transparent;
}

.caidanzu :deep(.el-menu-item) {
  height: 40px;
  line-height: 40px;
  margin-bottom: 4px;
  padding: 0 12px !important;
  border-radius: 8px;
  font-size: 13.5px;
  font-weight: 500;
  color: #bfcbd9;
  background-color: transparent;
  transition: background-color 0.18s ease, color 0.18s ease, transform 0.15s var(--sy-tanxing-quxian);
}

.caidanzu :deep(.el-menu-item:hover) {
  background-color: rgba(255, 255, 255, 0.07);
  color: #ffffff;
}

.caidanzu :deep(.el-menu-item:active) {
  transform: scale(0.98);
}

.caidanzu :deep(.el-menu-item.is-active) {
  background-color: rgba(0, 122, 255, 0.24);
  color: #7cc0ff;
  font-weight: 600;
}

.caidanzu :deep(.el-menu-item .el-icon) {
  font-size: 16px;
}

.dibu-shuaxinqu {
  padding: 10px 14px 12px;
}

.shuaxinquanwang-anniu.el-button {
  width: 100%;
  height: 34px;
  border-radius: 8px;
  background-color: rgba(0, 122, 255, 0.16);
  border: 1px solid rgba(64, 158, 255, 0.45);
  color: #d8ecff;
  font-weight: 500;
}

.shuaxinquanwang-anniu.el-button:hover,
.shuaxinquanwang-anniu.el-button:focus-visible,
.shuaxinquanwang-anniu.el-button:active {
  background-color: rgba(0, 122, 255, 0.3);
  border-color: #409cff;
  color: #ffffff;
}

.dibuzhuangtai {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 13px 16px;
  border: none;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  background: transparent;
  font-family: inherit;
  font-size: 12px;
  color: #cbd5e1;
  text-align: left;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.dibuzhuangtai:hover,
.dibuzhuangtai:focus-visible {
  background-color: rgba(255, 255, 255, 0.06);
  color: #ffffff;
  outline: none;
}

.zhuangtaidian {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
}

.zhuangtaidian.zaixian {
  background-color: #28cd41;
}

.zhuangtaidian.lixian {
  background-color: #ff3b30;
}
</style>
