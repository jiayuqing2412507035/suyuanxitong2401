<script setup>
/**
 * 联盟链节点监控页
 * 展示 3 个港口节点的在线状态、块高、邻居数与账本校验结果，并支持一键同步恢复
 */
import { ref, onMounted, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { huoquJiedianZhuangtai, huoquQukuaiLiebiao, chufaJiedianTongbu } from '../api/jiedianApi.js';
import { syQuanwangShuaxinXinhao, syQuanwangShuaxinZhong } from '../gongju/syShuaxinTongzhi.js';
import { syDuanHaxi, syGeshihuaShijian } from '../gongju/syGeshihua.js';
import JiedianKapian from '../components/jiankong/JiedianKapian.vue';

const jiazaiZhong = ref(false);
const quanwangYizhi = ref(null);
const jiedianLiebiao = ref([]);
const qukuaiLiebiao = ref([]);
const laiyuanMingcheng = ref('');

/**
 * 一次拉齐“节点状态 + 完整账本”
 */
async function shuaxinShuju() {
  jiazaiZhong.value = true;
  syQuanwangShuaxinZhong.value = true;

  try {
    const [zhuangtaiJieguo, qukuaiJieguo] = await Promise.all([
      huoquJiedianZhuangtai(),
      huoquQukuaiLiebiao(),
    ]);

    quanwangYizhi.value = zhuangtaiJieguo.quanwangYizhi;
    jiedianLiebiao.value = zhuangtaiJieguo.jiedianLiebiao || [];

    qukuaiLiebiao.value = qukuaiJieguo.qukuaiLiebiao || [];
    laiyuanMingcheng.value = qukuaiJieguo.laiyuanMingcheng || '';
  } catch (err) {
    ElMessage.error('读取节点状态失败：' + err.message);
  } finally {
    jiazaiZhong.value = false;
    syQuanwangShuaxinZhong.value = false;
  }
}

/**
 * 触发某个节点向邻居同步账本，随后刷新页面数据
 */
async function tongbuJiedian(juese) {
  try {
    const jieguo = await chufaJiedianTongbu(juese);
    ElMessage.success(jieguo.xiaoxi || '已触发同步');
    await shuaxinShuju();
  } catch (err) {
    ElMessage.error('同步失败：' + err.message);
  }
}

/**
 * 把区块里的业务数据压成一行摘要，便于表格展示
 */
function zhaiyao(qukuai) {
  const shuju = qukuai?.data;
  if (!shuju) {
    return '-';
  }
  if (typeof shuju === 'string') {
    return shuju;
  }
  const huanjie = shuju.huanjieMingcheng || shuju.huanjie || '';
  const pinming = shuju.shangpinMingcheng || '';
  const ma = shuju.suyuanMa || '';
  return [ma, pinming, huanjie].filter(Boolean).join(' · ') || '业务数据';
}

onMounted(shuaxinShuju);

// 侧边栏点“刷新全网状态”后，信号值变化会触发本页重新拉取
watch(syQuanwangShuaxinXinhao, shuaxinShuju);
</script>

<template>
  <div class="sy-yemian">
    <!-- 页头 -->
    <div class="sy-yemiantoubu">
      <div>
        <h1 class="sy-yemianbiaoti">联盟链节点监控</h1>
        <p class="sy-fubiaoti">三个港口节点实时状态、区块高度与账本完整性校验</p>
      </div>
      <el-button type="primary" :loading="jiazaiZhong" @click="shuaxinShuju">
        立即巡检
      </el-button>
    </div>

    <!-- 全网一致性提示 -->
    <el-alert
      v-if="quanwangYizhi !== null"
      class="sy-jianju-shang"
      :type="quanwangYizhi ? 'success' : 'error'"
      :closable="false"
      show-icon
      :title="quanwangYizhi ? '全网一致：三个节点最新哈希相同且账本校验通过' : '全网状态异常：存在离线节点、哈希不一致或账本被篡改'"
    />

    <!-- 节点卡片 -->
    <div class="sy-jiedian-wangge sy-jianju-shang">
      <JiedianKapian
        v-for="(jiedian, xiabiao) in jiedianLiebiao"
        :key="jiedian.juese"
        :jiedian="jiedian"
        :xulie="xiabiao"
        @tongbu="tongbuJiedian"
      />
    </div>

    <!-- 账本明细 -->
    <el-card class="sy-kapian sy-jianju-shang sy-kapian-man" shadow="never">
      <template #header>
        <div class="sy-mokuaitoubu">
          <span class="sy-mokuaitoubu-biaoti">
            区块链账本
            <span class="sy-kuai-shu">共 {{ qukuaiLiebiao.length }} 块</span>
          </span>
          <span class="sy-laiyuan" v-if="laiyuanMingcheng">数据来源：{{ laiyuanMingcheng }}</span>
        </div>
      </template>

      <el-table :data="qukuaiLiebiao" stripe height="100%" class="sy-biaoge-man">
        <el-table-column prop="index" label="高度" width="76" align="center" />
        <el-table-column label="区块哈希" min-width="190">
          <template #default="{ row }">
            <span class="sy-dengkuan sy-haxi">{{ syDuanHaxi(row.hash, 14, 10) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="前序哈希" min-width="190">
          <template #default="{ row }">
            <span class="sy-dengkuan sy-haxi sy-haxi-ruo">{{ syDuanHaxi(row.previousHash, 14, 10) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="出块时间" width="170">
          <template #default="{ row }">
            <span class="sy-shuzidenkuan">{{ syGeshihuaShijian(row.timestamp) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="业务摘要" min-width="240">
          <template #default="{ row }">
            <span class="sy-zhaiyao">{{ zhaiyao(row) }}</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.sy-jiedian-wangge {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.sy-mokuaitoubu-biaoti {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.sy-kuai-shu {
  margin-left: 8px;
  font-size: 12px;
  font-weight: 500;
  color: var(--sy-cizi);
}

.sy-laiyuan {
  font-size: 12px;
  color: var(--sy-cizi);
}

.sy-haxi {
  font-size: 12px;
}

.sy-haxi-ruo {
  color: var(--sy-cizi);
}

.sy-zhaiyao {
  font-size: 12.5px;
  color: var(--sy-zhuzi);
}

@media (max-width: 1360px) {
  .sy-jiedian-wangge {
    grid-template-columns: 1fr;
  }
}
</style>
