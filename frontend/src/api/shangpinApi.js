import { syQingqiuJson } from './syQingqiu.js';

/**
 * 查询跨境商品批次档案列表
 * 后端返回：{ shuju: [ { suyuanMa, shangpinBianma, shangpinMingcheng, ... } ] }
 * 传入 suyuanMa 关键字可按溯源码模糊筛选
 */
export async function huoquShangpinLiebiao(suyuanMa = '') {
  const chaxun = suyuanMa.trim() ? `?suyuanMa=${encodeURIComponent(suyuanMa.trim())}` : '';
  const jieguo = await syQingqiuJson(`/api/shangpin${chaxun}`);
  console.log('+++++++++++', '商品档案查询完成，共', jieguo.shuju?.length || 0, '条');
  return jieguo;
}

/**
 * 登记新的跨境商品批次档案
 * 不传 suyuanMa 时，后端会自动生成 FTP-年份-序号 形式的溯源码
 * @param {{shangpinBianma:string, shangpinMingcheng:string, yuanchandi?:string, guige?:string, piciHao?:string, suyuanMa?:string}} shangpinShuju
 */
export async function chuangjianShangpinDangan(shangpinShuju) {
  const jieguo = await syQingqiuJson('/api/shangpin', {
    method: 'POST',
    body: shangpinShuju,
  });
  console.log('*-*-*-*------****-----', '商品批次建档成功，溯源码:', jieguo.shuju?.suyuanMa);
  return jieguo;
}
