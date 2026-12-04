/**
 * ============================================================
 * 自贸港跨境溯源系统 —— 业务后端自测脚本
 * 运行方式：先启动三个区块链节点 + 业务后端，再执行
 *      npm run ceshi
 * 作用：按“建档 → 三角色流转上链 → 越权拦截 → 时间轴验签
 *       → 单证存证与验真”的顺序，把后端 8 组接口全部跑一遍，
 *       最后输出通过/失败统计，全部通过时进程退出码为 0。
 * 说明：脚本会真实写入一条商品档案和 3 个新区块，属于测试数据，
 *       作用是证明系统当前可用。
 * ============================================================
 */

// Node 18 以后自带 fetch，这里不需要额外安装 axios
const JICHU_DIZHI = process.env.CESHI_DIZHI || 'http://127.0.0.1:4000';

// 统计通过和失败的用例数量
let tongguoShu = 0;
let shibaiShu = 0;

/**
 * 打印一行用例结果，并累加统计
 * @param {boolean} shifouTongguo 这条用例是否通过
 * @param {string} yongliMingcheng 用例名称
 * @param {string} shuoming 补充说明
 */
function jilu(shifouTongguo, yongliMingcheng, shuoming = '') {
    if (shifouTongguo) {
        tongguoShu += 1;
        console.log(`[通过] ${yongliMingcheng}${shuoming ? ' —— ' + shuoming : ''}`);
    } else {
        shibaiShu += 1;
        console.log(`[失败] ${yongliMingcheng}${shuoming ? ' —— ' + shuoming : ''}`);
    }
}

/**
 * 统一的请求封装：把响应体解析成 JSON，同时保留 HTTP 状态码
 * @param {string} lujing 接口路径，例如 /api/jiankang
 * @param {object} xuanxiang fetch 的第二个参数
 * @returns {Promise<{zhuangtai:number, shuju:any}>}
 */
async function qingqiu(lujing, xuanxiang = {}) {
    const xiangying = await fetch(JICHU_DIZHI + lujing, xuanxiang);
    const wenben = await xiangying.text();

    let shuju = wenben;
    try {
        shuju = JSON.parse(wenben);
    } catch (err) {
        // 不是 JSON 就保留原始文本，便于排查
    }

    return { zhuangtai: xiangying.status, shuju };
}

/**
 * 提交 JSON 请求的简写
 */
function tijiaoJson(lujing, ti) {
    return qingqiu(lujing, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ti)
    });
}

/**
 * 主流程：按业务顺序逐段验证
 */
async function zhixingCeshi() {
    console.log('==================== 自贸港跨境溯源系统 · 后端自测 ====================');
    console.log('后端地址：' + JICHU_DIZHI);
    console.log('');

    // ---------- 用例 1：健康检查 ----------
    const jiankang = await qingqiu('/api/jiankang');
    jilu(
        jiankang.zhuangtai === 200 && jiankang.shuju?.zhuangtai === 'ok',
        '健康检查 /api/jiankang',
        jiankang.shuju?.fuwu || ''
    );

    // ---------- 用例 2：三个链节点是否都在线 ----------
    const jiedian = await qingqiu('/api/jiedian/zhuangtai');
    const jiedianLiebiao = jiedian.shuju?.jiedianLiebiao || [];
    const zaixianShu = jiedianLiebiao.filter((xiang) => xiang.zaixian).length;
    jilu(
        jiedian.zhuangtai === 200 && zaixianShu === 3,
        '节点状态 /api/jiedian/zhuangtai',
        `在线 ${zaixianShu}/3，全网一致=${jiedian.shuju?.quanwangYizhi}`
    );

    // 三节点没全部在线就没法上链，直接结束并给出提示
    if (zaixianShu < 3) {
        console.log('');
        console.log('提示：请先在 blockchain 目录启动三个节点');
        console.log('      npm run node:gongyingshang / node:wuliu / node:haiguan');
        return;
    }

    // ---------- 用例 3：商品建档，自动生成溯源码 ----------
    // 批次号带时间戳，保证反复运行也不会重复
    const piciHao = 'CESHI-' + Date.now();
    const jian = await tijiaoJson('/api/shangpin', {
        shangpinBianma: 'CESHI-BIANMA-' + Date.now(),
        shangpinMingcheng: '自测用澳洲进口成人奶粉',
        yuanchandi: '澳大利亚',
        guige: '900g/罐',
        piciHao
    });

    const suyuanMa = jian.shuju?.shuju?.suyuanMa || '';
    jilu(
        jian.zhuangtai === 201 && Boolean(suyuanMa),
        '商品建档 POST /api/shangpin',
        '生成溯源码 ' + suyuanMa
    );

    if (!suyuanMa) {
        console.log('建档失败，后续上链用例无法继续');
        return;
    }

    // ---------- 用例 4：先给单证算一个指纹（上传存证） ----------
    // 用内存里的文本模拟一份原产地证书，避免依赖本地文件
    const danzhengNeirong = '原产地证书：批次 ' + piciHao + '，产地澳大利亚墨尔本';
    const danzhengBiaodan = new FormData();
    danzhengBiaodan.append('wenjian', new Blob([danzhengNeirong], { type: 'text/plain' }), 'yuanchandi_zhengshu.txt');

    const shangchuan = await qingqiu('/api/danzheng/shangchuan', {
        method: 'POST',
        body: danzhengBiaodan
    });

    const danzhengHash = shangchuan.shuju?.shuju?.danzhengHash || '';
    jilu(
        shangchuan.zhuangtai === 201 && Boolean(danzhengHash),
        '单证存证 POST /api/danzheng/shangchuan',
        'SHA-256 ' + danzhengHash.slice(0, 16) + '…'
    );

    // ---------- 用例 5：三个角色按权限依次提交流转事件 ----------
    // 每个角色只能提交自己权限内的环节，这里故意按真实流程走一遍
    const liuzhuanLiebiao = [
        {
            caozuoJuese: 'gongyingshang',
            huanjie: 'chuchang_beian',
            didian: '墨尔本工厂',
            beizhu: '出厂备案',
            danzhengMingcheng: '原产地证书',
            danzhengHash
        },
        {
            caozuoJuese: 'wuliu',
            huanjie: 'baoshui_ruku',
            didian: '海口自贸港保税仓',
            beizhu: '海运到港入保税仓'
        },
        {
            caozuoJuese: 'haiguan',
            huanjie: 'haiguan_fangxing',
            didian: '海口综合保税区查验场',
            beizhu: '海关查验放行'
        }
    ];

    let shanglianChenggongShu = 0;
    for (const liuzhuan of liuzhuanLiebiao) {
        const jieguo = await tijiaoJson('/api/suyuan/shijian', { suyuanMa, ...liuzhuan });

        if (jieguo.zhuangtai === 201 && jieguo.shuju?.qukuai) {
            shanglianChenggongShu += 1;
            console.log(
                `        ${liuzhuan.caozuoJuese} 提交 ${liuzhuan.huanjie} → 区块 #${jieguo.shuju.qukuai.index}`
            );
        } else {
            console.log(
                `        ${liuzhuan.caozuoJuese} 提交 ${liuzhuan.huanjie} 失败：${JSON.stringify(jieguo.shuju)}`
            );
        }
    }
    jilu(shanglianChenggongShu === 3, '三角色流转上链 POST /api/suyuan/shijian', `${shanglianChenggongShu}/3 条成功`);

    // ---------- 用例 6：越权拦截（供应商不能提交海关放行） ----------
    const yuequan = await tijiaoJson('/api/suyuan/shijian', {
        suyuanMa,
        caozuoJuese: 'gongyingshang',
        huanjie: 'haiguan_fangxing',
        didian: '越权测试地点'
    });
    jilu(yuequan.zhuangtai === 403, '越权拦截（供应商提交海关放行应 403）', yuequan.shuju?.cuowu || '');

    // ---------- 用例 7：聚合时间轴 + 逐条验签 ----------
    const shijianzhou = await qingqiu('/api/suyuan/' + encodeURIComponent(suyuanMa));
    const jiluLiebiao = shijianzhou.shuju?.shijianzhou || [];
    const qianmingYouxiaoShu = jiluLiebiao.filter((xiang) => xiang.qianmingYouxiao === true).length;

    jilu(
        shijianzhou.zhuangtai === 200 && jiluLiebiao.length === 3 && qianmingYouxiaoShu === 3,
        '聚合时间轴 GET /api/suyuan/:suyuanMa',
        `共 ${jiluLiebiao.length} 条，Ed25519 验签通过 ${qianmingYouxiaoShu} 条`
    );

    // ---------- 用例 8：单证验真（原文件应通过，篡改后应不通过） ----------
    const yanzhenBiaodan = new FormData();
    yanzhenBiaodan.append('wenjian', new Blob([danzhengNeirong], { type: 'text/plain' }), 'yuanchandi_zhengshu.txt');
    yanzhenBiaodan.append('suyuanMa', suyuanMa);

    const yanzhen = await qingqiu('/api/danzheng/heyan', { method: 'POST', body: yanzhenBiaodan });
    jilu(yanzhen.shuju?.heyanTongguo === true, '单证验真（原文件）', yanzhen.shuju?.xiaoxi || '');

    // 故意改一个字符，模拟被篡改的单证
    const cuangaiBiaodan = new FormData();
    cuangaiBiaodan.append('wenjian', new Blob([danzhengNeirong + '（已篡改）'], { type: 'text/plain' }), 'yuanchandi_zhengshu.txt');
    cuangaiBiaodan.append('suyuanMa', suyuanMa);

    const cuangai = await qingqiu('/api/danzheng/heyan', { method: 'POST', body: cuangaiBiaodan });
    jilu(cuangai.shuju?.heyanTongguo === false, '单证验真（被篡改文件应识别出来）', cuangai.shuju?.zhuangtai || '');

    console.log('');
    console.log('测试溯源码：' + suyuanMa + '（可用于前端或接口联调）');
}

/**
 * 入口：捕获异常并输出最终统计
 */
(async () => {
    try {
        await zhixingCeshi();
    } catch (err) {
        shibaiShu += 1;
        console.log('');
        console.log('[异常] 自测过程中出错：' + err.message);
        console.log('       常见原因：后端没启动（先执行 npm run start）、端口不是 4000。');
    }

    console.log('');
    console.log(`==================== 结果：通过 ${tongguoShu} 项，失败 ${shibaiShu} 项 ====================`);

    // 有任何失败就返回非 0 退出码，方便 npm 与 CI 判断
    process.exit(shibaiShu === 0 ? 0 : 1);
})();
