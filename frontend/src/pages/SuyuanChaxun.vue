<script setup>
/**
 * 扫码溯源与验真页
 * 左侧：按溯源码聚合全链时间轴；右侧：单证指纹验真与链下单证列表
 */
import { ref, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { chaxunSuyuanShijianzhou } from '../api/suyuanApi.js';
import {
  huoquDanzhengLiebiao,
  heyanDanzhengWenjian,
  pinjieXiazaiDizhi,
} from '../api/danzhengApi.js';
import { syDuanHaxi, syGeshihuaShijian, syGeshihuaWenjianDaxiao } from '../gongju/syGeshihua.js';
import ShijianZhou from '../components/chaxun/ShijianZhou.vue';

/* ---------------- 溯源查询 ---------------- */
const chaxunMa = ref('FTP-2026-0001');
const chaxunZhong = ref(false);
const chaxunJieguo = ref(null);

async function zhixingChaxun() {
  const ma = chaxunMa.value.trim();
  if (!ma) {
    ElMessage.warning('请先输入溯源码');
    return;
  }

  chaxunZhong.value = true;
  try {
    chaxunJieguo.value = await chaxunSuyuanShijianzhou(ma);
    if (!chaxunJieguo.value?.shijianzhou?.length) {
      ElMessage.warning('该溯源码暂时没有上链记录');
    }
  } catch (err) {
    chaxunJieguo.value = null;
    ElMessage.error('查询失败：' + err.message);
  } finally {
    chaxunZhong.value = false;
  }
}

/* ---------------- 单证验真 ---------------- */
const yanzhenWenjian = ref(null);
const yanzhenZhong = ref(false);
const yanzhenJieguo = ref(null);

/**
 * 选中待验真文件，先暂存不上传
 */
function xuanzeYanzhenWenjian(shangchuanWenjian) {
  yanzhenWenjian.value = shangchuanWenjian?.raw || null;
  yanzhenJieguo.value = null;
}

/**
 * 上传原件，后端重算 SHA-256 并与链上存证指纹比对
 */
async function tijiaoYanzhen() {
  if (!yanzhenWenjian.value) {
    ElMessage.warning('请先选择要验真的单证原件');
    return;
  }

  yanzhenZhong.value = true;
  try {
    yanzhenJieguo.value = await heyanDanzhengWenjian(yanzhenWenjian.value, chaxunMa.value);
  } catch (err) {
    yanzhenJieguo.value = null;
    ElMessage.error('验真失败：' + err.message);
  } finally {
    yanzhenZhong.value = false;
  }
}

/* ---------------- 单证列表 ---------------- */
const danzhengLiebiao = ref([]);

async function shuaxinDanzhengLiebiao() {
  try {
    const jieguo = await huoquDanzhengLiebiao();
    danzhengLiebiao.value = jieguo.shuju || [];
  } catch (err) {
    ElMessage.error('读取单证列表失败：' + err.message);
  }
}

onMounted(() => {
  shuaxinDanzhengLiebiao();
});
</script>

<template>
  <div class="sy-yemian">
    <div class="sy-yemiantoubu">
      <div>
        <h1 class="sy-yemianbiaoti">扫码溯源与验真</h1>
        <p class="sy-fubiaoti">按溯源码聚合全链流转记录，并可上传单证原件比对 SHA-256 指纹</p>
      </div>
    </div>

    <!-- 搜索条 -->
    <el-card class="sy-kapian sy-jianju-shang" shadow="never">
      <div class="sy-chaxun-tiao">
        <el-input
          v-model="chaxunMa"
          placeholder="请输入溯源码，如 FTP-2026-0001"
          clearable
          size="large"
          class="sy-chaxun-shuru"
          @keyup.enter="zhixingChaxun"
        />
        <el-button type="primary" size="large" :loading="chaxunZhong" @click="zhixingChaxun">
          查询全链时间轴
        </el-button>
      </div>
    </el-card>

    <div class="sy-chaxun-buju sy-jianju-shang">
      <!-- 左：商品信息 + 时间轴 -->
      <div class="sy-chaxun-zuo">
        <el-card v-if="chaxunJieguo" class="sy-kapian" shadow="never">
          <template #header>
            <div class="sy-mokuaitoubu">
              <span class="sy-mokuaibiaoti">商品档案</span>
              <el-tag
                :type="chaxunJieguo.lianZhuangtai?.lianYouxiao ? 'success' : 'danger'"
                effect="light"
                size="small"
              >
                链上校验：{{ chaxunJieguo.lianZhuangtai?.lianYouxiao ? '通过' : '异常' }}
              </el-tag>
            </div>
          </template>

          <div class="sy-shangpin-xinxi">
            <div class="sy-xinxi-xiang">
              <span class="sy-xinxi-ming">溯源码</span>
              <span class="sy-xinxi-zhi sy-dengkuan">{{ chaxunJieguo.suyuanMa }}</span>
            </div>
            <div class="sy-xinxi-xiang">
              <span class="sy-xinxi-ming">商品名称</span>
              <span class="sy-xinxi-zhi">{{ chaxunJieguo.shangpinXinxi?.shangpinMingcheng || '-' }}</span>
            </div>
            <div class="sy-xinxi-xiang">
              <span class="sy-xinxi-ming">商品编码</span>
              <span class="sy-xinxi-zhi sy-dengkuan">{{ chaxunJieguo.shangpinXinxi?.shangpinBianma || '-' }}</span>
            </div>
            <div class="sy-xinxi-xiang">
              <span class="sy-xinxi-ming">原产地</span>
              <span class="sy-xinxi-zhi">{{ chaxunJieguo.shangpinXinxi?.yuanchandi || '-' }}</span>
            </div>
            <div class="sy-xinxi-xiang">
              <span class="sy-xinxi-ming">规格</span>
              <span class="sy-xinxi-zhi">{{ chaxunJieguo.shangpinXinxi?.guige || '-' }}</span>
            </div>
            <div class="sy-xinxi-xiang">
              <span class="sy-xinxi-ming">批次号</span>
              <span class="sy-xinxi-zhi sy-dengkuan">{{ chaxunJieguo.shangpinXinxi?.piciHao || '-' }}</span>
            </div>
          </div>

          <div class="sy-lian-zhuangtai">
            <span class="sy-lian-xiang">
              数据来源：{{ chaxunJieguo.lianZhuangtai?.laiyuanMingcheng || '-' }}
            </span>
            <span class="sy-lian-xiang">全链共 {{ chaxunJieguo.lianZhuangtai?.zongQukuaiShu || 0 }} 块</span>
            <span class="sy-lian-xiang">有效签名 {{ chaxunJieguo.tongji?.yiQianmingShu || 0 }} 条</span>
          </div>
        </el-card>

        <el-card v-if="chaxunJieguo" class="sy-kapian sy-jianju-shang" shadow="never">
          <template #header>
            <div class="sy-mokuaitoubu">
              <span class="sy-mokuaibiaoti">跨境流转时间轴</span>
              <span class="sy-tishi">共 {{ chaxunJieguo.shijianzhou?.length || 0 }} 条记录</span>
            </div>
          </template>

          <ShijianZhou :shijianzhou="chaxunJieguo.shijianzhou || []" />

          <el-empty
            v-if="!chaxunJieguo.shijianzhou?.length"
            description="该溯源码暂无上链记录"
            :image-size="90"
          />
        </el-card>

        <el-empty
          v-if="!chaxunJieguo"
          class="sy-kong-tishi"
          description="输入溯源码后点击查询，可看到从出厂到海关放行的完整链条"
          :image-size="110"
        />
      </div>

      <!-- 右：验真 + 单证列表 -->
      <div class="sy-chaxun-you">
        <el-card class="sy-kapian" shadow="never">
          <template #header>
            <span class="sy-mokuaibiaoti">单证防伪验真</span>
          </template>

          <div class="sy-yanzhen-qu">
            <el-upload
              :auto-upload="false"
              :show-file-list="false"
              :limit="1"
              :on-change="xuanzeYanzhenWenjian"
            >
              <el-button>选择单证原件</el-button>
            </el-upload>

            <span v-if="yanzhenWenjian" class="sy-yanzhen-wenjian">{{ yanzhenWenjian.name }}</span>
            <span v-else class="sy-tishi">支持任意格式，最大 10MB</span>

            <el-button type="primary" :loading="yanzhenZhong" @click="tijiaoYanzhen">
              上传并验真
            </el-button>
          </div>

          <el-alert
            v-if="yanzhenJieguo"
            class="sy-jianju-shang"
            :type="yanzhenJieguo.heyanTongguo ? 'success' : 'warning'"
            :closable="false"
            show-icon
            :title="yanzhenJieguo.xiaoxi"
          >
            <div class="sy-yanzhen-shuoming">
              <div class="sy-dengkuan">本次指纹：{{ syDuanHaxi(yanzhenJieguo.shangchuanHash, 14, 10) }}</div>
              <div v-if="yanzhenJieguo.zhuangtai">判定结果：{{ yanzhenJieguo.zhuangtai }}</div>
            </div>
          </el-alert>
        </el-card>

        <el-card class="sy-kapian sy-jianju-shang" shadow="never">
          <template #header>
            <div class="sy-mokuaitoubu">
              <span class="sy-mokuaibiaoti">链下单证</span>
              <el-button text size="small" @click="shuaxinDanzhengLiebiao">刷新</el-button>
            </div>
          </template>

          <el-table :data="danzhengLiebiao" size="small" max-height="360">
            <el-table-column label="单证" min-width="120">
              <template #default="{ row }">
                <span class="sy-danzheng-ming">{{ row.danzhengMingcheng }}</span>
              </template>
            </el-table-column>
            <el-table-column label="大小" width="82" align="right">
              <template #default="{ row }">
                {{ syGeshihuaWenjianDaxiao(row.wenjianDaxiao) }}
              </template>
            </el-table-column>
            <el-table-column label="上传时间" width="150">
              <template #default="{ row }">
                <span class="sy-shuzidenkuan">{{ syGeshihuaShijian(row.shangchuanShijian) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="指纹" min-width="120">
              <template #default="{ row }">
                <span class="sy-dengkuan sy-haxi">{{ syDuanHaxi(row.danzhengHash, 8, 6) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="72" align="center">
              <template #default="{ row }">
                <a :href="pinjieXiazaiDizhi(row.danzhengBianhao)" target="_blank" class="sy-xiazai">下载</a>
              </template>
            </el-table-column>
          </el-table>

          <el-empty v-if="!danzhengLiebiao.length" description="还没有上传过单证" :image-size="80" />
        </el-card>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sy-chaxun-tiao {
  display: flex;
  gap: 12px;
  align-items: center;
}

.sy-chaxun-shuru {
  flex: 1;
}

.sy-chaxun-buju {
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(300px, 1fr);
  gap: 16px;
  align-items: start;
}

.sy-shangpin-xinxi {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px 16px;
}

.sy-xinxi-xiang {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.sy-xinxi-ming {
  font-size: 11px;
  color: var(--sy-cizi);
}

.sy-xinxi-zhi {
  font-size: 13px;
  font-weight: 550;
  color: var(--sy-zhuzi);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sy-lian-zhuangtai {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgba(60, 60, 67, 0.08);
  display: flex;
  gap: 18px;
  flex-wrap: wrap;
  font-size: 11.5px;
  color: var(--sy-cizi);
}

.sy-tishi {
  font-size: 11.5px;
  color: var(--sy-cizi);
}

.sy-kong-tishi {
  margin-top: 40px;
}

/* 空状态说明文字允许换行，避免窄屏被截断 */
.sy-kong-tishi :deep(.el-empty__description p) {
  white-space: normal;
  text-align: center;
  line-height: 1.6;
}

.sy-yanzhen-qu {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-start;
}

.sy-yanzhen-wenjian {
  font-size: 12.5px;
  color: var(--sy-zhuzi);
  word-break: break-all;
}

.sy-yanzhen-shuoming {
  margin-top: 4px;
  font-size: 11.5px;
  color: var(--sy-cizi);
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.sy-danzheng-ming {
  font-size: 12.5px;
}

.sy-haxi {
  font-size: 11px;
  color: var(--sy-cizi);
}

.sy-xiazai {
  color: var(--el-color-primary);
  text-decoration: none;
  font-size: 12px;
}

@media (max-width: 1280px) {
  .sy-chaxun-buju {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 900px) {
  .sy-shangpin-xinxi {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
