<script setup>
/**
 * 跨境流转与存证页
 * 左栏：商品建档 → 流转事件上链（可附带单证 SHA-256 指纹）
 * 右栏：三方角色权限说明，避免提交越权环节
 */
import { ref, reactive, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { chuangjianShangpinDangan } from '../api/shangpinApi.js';
import { tijiaoSuyuanShijian } from '../api/suyuanApi.js';
import { shangchuanDanzhengWenjian } from '../api/danzhengApi.js';
import { huanjieMingchengZidian, jueseXuanxiangLiebiao, syHuoquJuesePeizhi } from '../peizhi/jueseZidian.js';
import { syDuanHaxi } from '../gongju/syGeshihua.js';
import ShangpinDangan from '../components/luru/ShangpinDangan.vue';

/* ---------------- ① 建档结果 ---------------- */
const dangqianShangpin = ref(null);

function jieshouJiandang(shangpin) {
  dangqianShangpin.value = shangpin;
  liuzhuan.suyuanMa = shangpin.suyuanMa || '';
  ElMessage.success(`溯源码 ${shangpin.suyuanMa} 已自动填入下方表单`);
}

/* ---------------- ② 流转事件表单 ---------------- */
const liuzhuanBiaodanRef = ref(null);
const tijiaoZhong = ref(false);

const liuzhuan = reactive({
  suyuanMa: '',
  caozuoJuese: 'gongyingshang',
  huanjie: 'chuchang_beian',
  didian: '',
  beizhu: '',
  danzhengMingcheng: '',
  danzhengHash: '',
});

// 当前角色可选环节：只展示该角色被授权的环节，避免前端误选
const keXuanHuanjie = computed(() => {
  const juese = syHuoquJuesePeizhi(liuzhuan.caozuoJuese);
  return (juese?.yunxuHuanjie || []).map((bianma) => ({
    bianma,
    mingcheng: huanjieMingchengZidian[bianma] || bianma,
  }));
});

const liuzhuanGuize = {
  suyuanMa: [{ required: true, message: '请填写溯源码', trigger: 'blur' }],
  caozuoJuese: [{ required: true, message: '请选择操作角色', trigger: 'change' }],
  huanjie: [{ required: true, message: '请选择流转环节', trigger: 'change' }],
  didian: [{ required: true, message: '请填写操作地点', trigger: 'blur' }],
};

/**
 * 切换角色时：环节回落到该角色第一个可用环节，地点带出该角色默认地点
 */
function qiehuanJuese(jueseBianma) {
  const juese = syHuoquJuesePeizhi(jueseBianma);
  liuzhuan.huanjie = juese?.yunxuHuanjie?.[0] || '';
  liuzhuan.didian = juese?.morenDidian || '';
}

/* ---------------- ③ 单证上传 ---------------- */
const danzhengShangchuanZhong = ref(false);
const danzhengWenjianming = ref('');

/**
 * 选中文件后立即上传存证，拿回 SHA-256 指纹随事件一起上链
 */
async function chuliDanzheng(shangchuanWenjian) {
  const wenjian = shangchuanWenjian?.raw;
  if (!wenjian) {
    return;
  }

  danzhengShangchuanZhong.value = true;
  try {
    const jieguo = await shangchuanDanzhengWenjian(wenjian);
    const danzheng = jieguo.shuju || {};
    liuzhuan.danzhengMingcheng = danzheng.danzhengMingcheng || wenjian.name;
    liuzhuan.danzhengHash = danzheng.danzhengHash || '';
    danzhengWenjianming.value = liuzhuan.danzhengMingcheng;
    ElMessage.success('单证已存证，指纹已生成');
  } catch (err) {
    ElMessage.error('单证上传失败：' + err.message);
    liuzhuan.danzhengMingcheng = '';
    liuzhuan.danzhengHash = '';
    danzhengWenjianming.value = '';
  } finally {
    danzhengShangchuanZhong.value = false;
  }
}

/* ---------------- ④ 提交流转事件 ---------------- */
const zuijinShangliao = ref(null);

async function tijiaoLiuzhuan() {
  if (!liuzhuanBiaodanRef.value) {
    return;
  }

  const tongguo = await liuzhuanBiaodanRef.value.validate().catch(() => false);
  if (!tongguo) {
    return;
  }

  tijiaoZhong.value = true;
  try {
    const jieguo = await tijiaoSuyuanShijian({ ...liuzhuan });
    zuijinShangliao.value = {
      suyuanMa: liuzhuan.suyuanMa,
      huanjie: huanjieMingchengZidian[liuzhuan.huanjie] || liuzhuan.huanjie,
      juese: syHuoquJuesePeizhi(liuzhuan.caozuoJuese)?.mingcheng || liuzhuan.caozuoJuese,
      kuaiGao: jieguo.qukuai?.index,
      haxi: jieguo.qukuai?.hash,
    };
    ElMessage.success(`上链成功，打包进区块 #${jieguo.qukuai?.index}`);

    // 只清空备注，保留溯源码与角色，方便连续录入下一个环节
    liuzhuan.beizhu = '';
    liuzhuan.danzhengMingcheng = '';
    liuzhuan.danzhengHash = '';
    danzhengWenjianming.value = '';
  } catch (err) {
    ElMessage.error('上链失败：' + err.message);
  } finally {
    tijiaoZhong.value = false;
  }
}

// 页面初次进入时带出角色默认地点
qiehuanJuese(liuzhuan.caozuoJuese);
</script>

<template>
  <div class="sy-yemian">
    <div class="sy-yemiantoubu">
      <div>
        <h1 class="sy-yemianbiaoti">跨境流转与存证</h1>
        <p class="sy-fubiaoti">先建档拿溯源码，再由对应角色提交流转环节，后端自动签名并路由上链</p>
      </div>
      <el-tag v-if="dangqianShangpin" type="primary" effect="light" size="large">
        当前溯源码：{{ dangqianShangpin.suyuanMa }}
      </el-tag>
    </div>

    <div class="sy-luru-buju sy-jianju-shang">
      <!-- 左栏 -->
      <div class="sy-luru-zuo">
        <ShangpinDangan @jiandangChenggong="jieshouJiandang" />

        <el-card class="sy-kapian sy-jianju-shang" shadow="never">
          <template #header>
            <div class="sy-mokuaitoubu">
              <span class="sy-mokuaibiaoti">② 流转事件上链</span>
              <span class="sy-tishi">环节随角色权限联动</span>
            </div>
          </template>

          <el-form ref="liuzhuanBiaodanRef" :model="liuzhuan" :rules="liuzhuanGuize" label-position="top">
            <div class="sy-shuanglie">
              <el-form-item label="操作角色" prop="caozuoJuese">
                <el-select v-model="liuzhuan.caozuoJuese" class="sy-quankuan" @change="qiehuanJuese">
                  <el-option
                    v-for="juese in jueseXuanxiangLiebiao"
                    :key="juese.juese"
                    :label="juese.mingcheng"
                    :value="juese.juese"
                  >
                    <span>{{ juese.mingcheng }}</span>
                    <span class="sy-xuanxiang-fuzhu">{{ juese.jiedianShuoming }}</span>
                  </el-option>
                </el-select>
              </el-form-item>

              <el-form-item label="流转环节" prop="huanjie">
                <el-select v-model="liuzhuan.huanjie" class="sy-quankuan">
                  <el-option
                    v-for="huanjie in keXuanHuanjie"
                    :key="huanjie.bianma"
                    :label="huanjie.mingcheng"
                    :value="huanjie.bianma"
                  />
                </el-select>
              </el-form-item>

              <el-form-item label="溯源码" prop="suyuanMa">
                <el-input v-model="liuzhuan.suyuanMa" placeholder="如 FTP-2026-0001" clearable />
              </el-form-item>

              <el-form-item label="操作地点" prop="didian">
                <el-input v-model="liuzhuan.didian" placeholder="如 墨尔本工厂" clearable />
              </el-form-item>
            </div>

            <el-form-item label="备注">
              <el-input
                v-model="liuzhuan.beizhu"
                type="textarea"
                :rows="2"
                placeholder="如：出厂备案，批次合格"
              />
            </el-form-item>

            <el-form-item label="附带电子单证（可选）">
              <div class="sy-danzheng-qu">
                <el-upload
                  :auto-upload="false"
                  :show-file-list="false"
                  :limit="1"
                  :on-change="chuliDanzheng"
                >
                  <el-button :loading="danzhengShangchuanZhong">选择单证并计算指纹</el-button>
                </el-upload>

                <div v-if="liuzhuan.danzhengHash" class="sy-danzheng-xinxi">
                  <el-tag type="success" size="small" effect="light">已存证</el-tag>
                  <span class="sy-danzheng-ming">{{ danzhengWenjianming }}</span>
                  <span class="sy-danzheng-haxi sy-dengkuan">{{ syDuanHaxi(liuzhuan.danzhengHash, 10, 8) }}</span>
                </div>
                <span v-else class="sy-tishi">不传单证也能上链，只记录流转环节本身</span>
              </div>
            </el-form-item>

            <el-button type="primary" :loading="tijiaoZhong" @click="tijiaoLiuzhuan">
              签名并提交上链
            </el-button>
          </el-form>

          <!-- 最近一次上链结果 -->
          <el-alert
            v-if="zuijinShangliao"
            class="sy-jianju-shang"
            type="success"
            :closable="false"
            show-icon
            :title="`${zuijinShangliao.juese} · ${zuijinShangliao.huanjie} 已写入区块 #${zuijinShangliao.kuaiGao}`"
          >
            <span class="sy-dengkuan">区块哈希 {{ syDuanHaxi(zuijinShangliao.haxi, 14, 10) }}</span>
          </el-alert>
        </el-card>
      </div>

      <!-- 右栏：角色权限说明 -->
      <div class="sy-luru-you">
        <el-card class="sy-kapian" shadow="never">
          <template #header>
            <span class="sy-mokuaibiaoti">三方角色权限</span>
          </template>

          <div v-for="juese in jueseXuanxiangLiebiao" :key="juese.juese" class="sy-juese-xiang">
            <div class="sy-juese-toubu">
              <span class="sy-juese-ming">{{ juese.mingcheng }}</span>
              <span class="sy-juese-dizhi sy-dengkuan">{{ juese.jiedianShuoming }}</span>
            </div>
            <div class="sy-juese-huanjie">
              <el-tag
                v-for="bianma in juese.yunxuHuanjie"
                :key="bianma"
                size="small"
                effect="plain"
                class="sy-huanjie-tag"
              >
                {{ huanjieMingchengZidian[bianma] || bianma }}
              </el-tag>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sy-luru-buju {
  display: grid;
  grid-template-columns: minmax(0, 1.72fr) minmax(280px, 1fr);
  gap: 16px;
  align-items: start;
}

.sy-shuanglie {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 16px;
}

.sy-quankuan {
  width: 100%;
}

.sy-xuanxiang-fuzhu {
  float: right;
  margin-left: 12px;
  font-size: 11px;
  color: var(--sy-cizi);
}

.sy-tishi {
  font-size: 11.5px;
  color: var(--sy-cizi);
}

.sy-danzheng-qu {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sy-danzheng-xinxi {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.sy-danzheng-ming {
  font-size: 12.5px;
  color: var(--sy-zhuzi);
}

.sy-danzheng-haxi {
  font-size: 11px;
  color: var(--sy-cizi);
}

/* 右栏角色卡 */
.sy-juese-xiang + .sy-juese-xiang {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid rgba(60, 60, 67, 0.08);
}

.sy-juese-toubu {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.sy-juese-ming {
  font-size: 13.5px;
  font-weight: 600;
}

.sy-juese-dizhi {
  font-size: 10.5px;
  color: var(--sy-cizi);
}

.sy-juese-huanjie {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.sy-huanjie-tag {
  --el-tag-border-radius: 999px;
}

@media (max-width: 1200px) {
  .sy-luru-buju {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 900px) {
  .sy-shuanglie {
    grid-template-columns: 1fr;
  }
}
</style>
