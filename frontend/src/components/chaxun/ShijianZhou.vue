<script setup>
/**
 * 溯源时间轴组件
 * 把 /api/suyuan/:suyuanMa 返回的 shijianzhou 渲染成一条纵向时间轴
 */
import { syDuanHaxi, syGeshihuaShijian } from '../../gongju/syGeshihua.js';

defineProps({
  shijianzhou: { type: Array, default: () => [] },
});

// 环节配色：备案 / 运输 / 入库 / 查验各用一种色，方便一眼区分
const huanjieYanse = {
  chuchang_beian: '#007aff',
  haiwai_fahuo: '#5ac8fa',
  haiyun_yunshu: '#34aadc',
  baoshui_ruku: '#ff9500',
  wenkong_xunjian: '#ffb340',
  baoguan_heyan: '#af52de',
  haiguan_fangxing: '#28cd41',
};

function quYanse(huanjie) {
  return huanjieYanse[huanjie] || '#8e8e93';
}

/**
 * 签名状态分三种：
 * - 有签名且验签通过：签名有效
 * - 有签名但验签失败：签名异常（数据被改过）
 * - 根本没有签名：命令行工具 shuruShanglian.js 直接上链的记录，属于正常情况
 */
function qianmingTag(shijian) {
  if (!shijian.youQianming) {
    return { type: 'info', wenben: '无签名（命令行录入）' };
  }
  if (shijian.qianmingYouxiao) {
    return { type: 'success', wenben: '签名有效' };
  }
  return { type: 'danger', wenben: '签名异常' };
}
</script>

<template>
  <el-timeline class="sy-shijianzhou">
    <el-timeline-item
      v-for="(shijian, xiabiao) in shijianzhou"
      :key="shijian.shijianBianhao + xiabiao"
      :timestamp="syGeshihuaShijian(shijian.chukuaiShijian)"
      placement="top"
      :color="quYanse(shijian.huanjie)"
      size="large"
    >
      <div class="sy-shijian-kapian">
        <div class="sy-shijian-toubu">
          <span class="sy-shijian-huanjie">{{ shijian.huanjieMingcheng || shijian.huanjie }}</span>
          <el-tag
            size="small"
            effect="light"
            :type="qianmingTag(shijian).type"
          >
            {{ qianmingTag(shijian).wenben }}
          </el-tag>
        </div>

        <div class="sy-shijian-miaoshu">
          <span class="sy-shijian-juese">{{ shijian.jueseMingcheng || shijian.caozuoJuese }}</span>
          <span class="sy-shijian-fenge">·</span>
          <span>{{ shijian.didian }}</span>
        </div>

        <div v-if="shijian.beizhu" class="sy-shijian-beizhu">{{ shijian.beizhu }}</div>

        <div class="sy-shijian-dibiao">
          <span>区块 #{{ shijian.qukuaiSuoyin }}</span>
          <span class="sy-dengkuan">{{ syDuanHaxi(shijian.qukuaiHash, 12, 8) }}</span>
          <span v-if="shijian.danzhengHash" class="sy-danzheng-lian">
            单证指纹 {{ syDuanHaxi(shijian.danzhengHash, 10, 6) }}
          </span>
        </div>
      </div>
    </el-timeline-item>
  </el-timeline>
</template>

<style scoped>
.sy-shijianzhou {
  padding-left: 2px;
}

.sy-shijian-kapian {
  padding: 2px 0 6px;
}

.sy-shijian-toubu {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.sy-shijian-huanjie {
  font-size: 14px;
  font-weight: 620;
  letter-spacing: -0.01em;
  color: var(--sy-zhuzi);
}

.sy-shijian-miaoshu {
  margin-top: 5px;
  font-size: 12.5px;
  color: var(--sy-cizi);
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.sy-shijian-juese {
  color: var(--sy-zhuzi);
  font-weight: 550;
}

.sy-shijian-fenge {
  color: rgba(60, 60, 67, 0.28);
}

.sy-shijian-beizhu {
  margin-top: 6px;
  font-size: 12px;
  color: var(--sy-cizi);
  background: rgba(242, 244, 248, 0.7);
  border-radius: 8px;
  padding: 6px 9px;
}

.sy-shijian-dibiao {
  margin-top: 7px;
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 11px;
  color: var(--sy-cizi);
}

.sy-danzheng-lian {
  color: #0a7f3f;
}
</style>
