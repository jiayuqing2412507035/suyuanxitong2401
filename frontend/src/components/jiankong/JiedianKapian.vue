<script setup>
/**
 * 单个港口节点状态卡片
 * 由“联盟链节点监控”页循环渲染三张
 */
import { computed } from 'vue';
import { syDuanHaxi } from '../../gongju/syGeshihua.js';

const shuxing = defineProps({
  jiedian: { type: Object, required: true },
  xulie: { type: Number, default: 0 },
});

const fasong = defineEmits(['tongbu']);

// 节点是否在线，决定卡片顶部状态灯颜色与文案
const zaixian = computed(() => Boolean(shuxing.jiedian?.zaixian));

// 缩小显示的哈希，避免卡片被长串撑破
const duanHaxi = computed(() => syDuanHaxi(shuxing.jiedian?.latestHash));
</script>

<template>
  <div class="sy-jiedian-kapian sy-kapian" :class="{ 'is-lixian': !zaixian }">
    <div class="sy-jiedian-toubu">
      <div class="sy-jiedian-shenfen">
        <span class="sy-zhuangtai-dian" :class="zaixian ? 'sy-maichong-lu' : 'sy-maichong-hong'"></span>
        <span class="sy-jiedian-mingcheng">{{ jiedian.mingcheng }}</span>
      </div>
      <el-tag :type="zaixian ? 'success' : 'danger'" size="small" effect="light">
        {{ zaixian ? '在线' : '离线' }}
      </el-tag>
    </div>

    <div class="sy-jiedian-juese">{{ jiedian.juese }}</div>

    <!-- 核心数字：块高 -->
    <div class="sy-jiedian-kuaiGao">
      <span class="sy-kuaiGao-shu sy-shuzidenkuan">{{ jiedian.blockCount }}</span>
      <span class="sy-kuaiGao-danwei">块</span>
    </div>

    <!-- 明细指标 -->
    <div class="sy-jiedian-zhibiao">
      <div class="sy-zhibiao-xiang">
        <span class="sy-zhibiao-ming">邻居节点</span>
        <span class="sy-zhibiao-zhi sy-shuzidenkuan">{{ jiedian.peerCount }}</span>
      </div>
      <div class="sy-zhibiao-xiang">
        <span class="sy-zhibiao-ming">API 端口</span>
        <span class="sy-zhibiao-zhi sy-shuzidenkuan">{{ jiedian.apiPort }}</span>
      </div>
      <div class="sy-zhibiao-xiang">
        <span class="sy-zhibiao-ming">P2P 端口</span>
        <span class="sy-zhibiao-zhi sy-shuzidenkuan">{{ jiedian.p2pPort }}</span>
      </div>
      <div class="sy-zhibiao-xiang">
        <span class="sy-zhibiao-ming">账本校验</span>
        <span class="sy-zhibiao-zhi" :class="jiedian.valid ? 'is-zhengchang' : 'is-yichang'">
          {{ jiedian.valid ? '正常' : '异常' }}
        </span>
      </div>
    </div>

    <div class="sy-jiedian-haxi">
      <span class="sy-haxi-ming">最新哈希</span>
      <span class="sy-haxi-zhi sy-dengkuan">{{ duanHaxi }}</span>
    </div>

    <div class="sy-jiedian-dibu">
      <span class="sy-jiedian-dizhi sy-dengkuan">{{ jiedian.apiDizhi }}</span>
      <el-button size="small" text type="primary" @click="fasong('tongbu', jiedian.juese)">
        同步恢复
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.sy-jiedian-kapian {
  padding: 16px 18px 14px;
  display: flex;
  flex-direction: column;
}

.sy-jiedian-kapian.is-lixian {
  opacity: 0.72;
}

.sy-jiedian-toubu {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.sy-jiedian-shenfen {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.sy-zhuangtai-dian {
  width: 8px;
  height: 8px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #28cd41;
}

.sy-jiedian-kapian.is-lixian .sy-zhuangtai-dian {
  background: #ff3b30;
}

.sy-jiedian-mingcheng {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--sy-zhuzi);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sy-jiedian-juese {
  margin-top: 2px;
  font-size: 11px;
  color: var(--sy-cizi);
  letter-spacing: 0.02em;
}

.sy-jiedian-kuaiGao {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin: 12px 0 10px;
}

.sy-kuaiGao-shu {
  font-size: 34px;
  font-weight: 680;
  line-height: 1;
  letter-spacing: -0.03em;
  color: var(--el-color-primary);
}

.sy-kuaiGao-danwei {
  font-size: 12px;
  color: var(--sy-cizi);
}

.sy-jiedian-zhibiao {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 12px;
  padding: 10px 0;
  border-top: 1px solid rgba(60, 60, 67, 0.08);
  border-bottom: 1px solid rgba(60, 60, 67, 0.08);
}

.sy-zhibiao-xiang {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.sy-zhibiao-ming {
  font-size: 11.5px;
  color: var(--sy-cizi);
  white-space: nowrap;
}

.sy-zhibiao-zhi {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--sy-zhuzi);
}

.sy-zhibiao-zhi.is-zhengchang {
  color: #1f9d3a;
}

.sy-zhibiao-zhi.is-yichang {
  color: #d92c20;
}

.sy-jiedian-haxi {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 0 2px;
}

.sy-haxi-ming {
  font-size: 11.5px;
  color: var(--sy-cizi);
  white-space: nowrap;
}

.sy-haxi-zhi {
  font-size: 11px;
  color: var(--sy-zhuzi);
}

.sy-jiedian-dibu {
  margin-top: 6px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.sy-jiedian-dizhi {
  font-size: 10.5px;
  color: var(--sy-cizi);
}

@media (max-width: 1280px) {
  .sy-jiedian-zhibiao {
    grid-template-columns: 1fr;
  }
}
</style>
