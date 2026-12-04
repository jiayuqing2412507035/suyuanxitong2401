<script setup>
/**
 * 商品批次建档卡片
 * 建档成功后把后端生成的溯源码抛给父页面，自动填进流转表单
 */
import { ref, reactive } from 'vue';
import { ElMessage } from 'element-plus';
import { chuangjianShangpinDangan } from '../../api/shangpinApi.js';

const fasong = defineEmits(['jiandangChenggong']);

const biaodanRef = ref(null);
const tijiaoZhong = ref(false);

const biaodan = reactive({
  shangpinBianma: '',
  shangpinMingcheng: '澳洲进口成人奶粉',
  yuanchandi: '澳大利亚',
  guige: '900g/罐',
  piciHao: '',
});

// 简单校验：编码和名称必填，其余可留空走默认值
const guize = {
  shangpinBianma: [{ required: true, message: '请填写商品编码', trigger: 'blur' }],
  shangpinMingcheng: [{ required: true, message: '请填写商品名称', trigger: 'blur' }],
};

/**
 * 提交建档
 */
async function tijiao() {
  if (!biaodanRef.value) {
    return;
  }

  const tongguo = await biaodanRef.value.validate().catch(() => false);
  if (!tongguo) {
    return;
  }

  tijiaoZhong.value = true;
  try {
    const jieguo = await chuangjianShangpinDangan({ ...biaodan });
    const xinShangpin = jieguo.shuju || {};
    ElMessage.success(`建档成功，溯源码 ${xinShangpin.suyuanMa}`);
    fasong('jiandangChenggong', xinShangpin);

    // 清空编码和批次号，方便连续录入不同批次
    biaodan.shangpinBianma = '';
    biaodan.piciHao = '';
  } catch (err) {
    ElMessage.error('建档失败：' + err.message);
  } finally {
    tijiaoZhong.value = false;
  }
}
</script>

<template>
  <el-card class="sy-kapian" shadow="never">
    <template #header>
      <div class="sy-mokuaitoubu">
        <span class="sy-mokuaibiaoti">① 商品批次建档</span>
        <span class="sy-tishi">溯源码由后端自动排号</span>
      </div>
    </template>

    <el-form ref="biaodanRef" :model="biaodan" :rules="guize" label-position="top">
      <div class="sy-shuanglie">
        <el-form-item label="商品编码" prop="shangpinBianma">
          <el-input v-model="biaodan.shangpinBianma" placeholder="如 AUS-MILK-001" clearable />
        </el-form-item>
        <el-form-item label="商品名称" prop="shangpinMingcheng">
          <el-input v-model="biaodan.shangpinMingcheng" placeholder="如 澳洲进口成人奶粉" clearable />
        </el-form-item>
        <el-form-item label="原产地">
          <el-input v-model="biaodan.yuanchandi" placeholder="如 澳大利亚" clearable />
        </el-form-item>
        <el-form-item label="规格">
          <el-input v-model="biaodan.guige" placeholder="如 900g/罐" clearable />
        </el-form-item>
        <el-form-item label="批次号">
          <el-input v-model="biaodan.piciHao" placeholder="留空自动生成" clearable />
        </el-form-item>
      </div>

      <el-button type="primary" :loading="tijiaoZhong" @click="tijiao">
        建档并生成溯源码
      </el-button>
    </el-form>
  </el-card>
</template>

<style scoped>
.sy-tishi {
  font-size: 11.5px;
  color: var(--sy-cizi);
}

.sy-shuanglie {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 16px;
}

@media (max-width: 1100px) {
  .sy-shuanglie {
    grid-template-columns: 1fr;
  }
}
</style>
