import { issue14RelatedNotes } from './related-14'

export type WhitepaperRelatedNote = {
  sectionTitle: string
  href: string
  label: string
}

const relatedNotes: Record<string, WhitepaperRelatedNote[]> = {
  '1': [{ sectionTitle: '仓库六大守则', href: '/xiefu-yuncang', label: '鞋服云仓服务' }],
  '2': [
    { sectionTitle: '服务与责任事故管理', href: '/xiefu-yuncang', label: '鞋服云仓服务' },
    { sectionTitle: '上海仓运营应对', href: '/huadong-xiefu-yuncang', label: '华东鞋服云仓服务' },
  ],
  '3': [
    { sectionTitle: '给你零库存服装供应链', href: '/xiefu-yuncang', label: '鞋服云仓服务' },
    {
      sectionTitle: '全国智通算法快递平台',
      href: '/#dp-yundao-platform',
      label: '运到智能寄件平台',
    },
  ],
  '4': [
    {
      sectionTitle: '第三季度签约喜讯：又一批服装标杆客户选择了新亦源云仓',
      href: '/cases',
      label: '合作案例',
    },
    {
      sectionTitle: '连锁企业全场景寄件解决方案：SAAS｜企业快递管理平台',
      href: '/#dp-yundao-platform',
      label: '运到智能寄件平台',
    },
    {
      sectionTitle: '遇见物流人：浅谈鞋服云仓6S管理',
      href: '/xiefu-yuncang',
      label: '鞋服云仓服务',
    },
  ],
  '5': [
    {
      sectionTitle: '广检集团与新亦源达成合作，共同推进鞋服QC技能认证培训项目',
      href: '/tuihuo-zhijian',
      label: '退货质检服务',
    },
    {
      sectionTitle: '印花加工的系统应用——新亦源印花服装供应链',
      href: '/xiefu-yuncang',
      label: '鞋服云仓服务',
    },
  ],
  '6': [
    {
      sectionTitle: '广检集团与新亦源第一期鞋服 QC 技能认证培训班成功举办',
      href: '/tuihuo-zhijian',
      label: '退货质检服务',
    },
    {
      sectionTitle: '运到智能寄件平台的应用价值',
      href: '/#dp-yundao-platform',
      label: '运到智能寄件平台',
    },
  ],
  '7': [
    { sectionTitle: '揭秘 0 库存印花 T 恤供应链', href: '/xiefu-yuncang', label: '鞋服云仓服务' },
    { sectionTitle: '质检前置培训经验分享', href: '/tuihuo-zhijian', label: '退货质检服务' },
  ],
  '8': [
    {
      sectionTitle: '物流突破创新案例：如何实现零库存服装供应链',
      href: '/xiefu-yuncang',
      label: '鞋服云仓服务',
    },
    {
      sectionTitle: '数字化物流系统：鞋服行业的战略之翼',
      href: '/#svc-logistics-cloud',
      label: '物流数字化',
    },
  ],
  '9': [
    {
      sectionTitle: '鞋服云仓：创新服务模式与 ESG 理念的完美融合',
      href: '/xiefu-yuncang',
      label: '鞋服云仓服务',
    },
    {
      sectionTitle: '把专业做到极致：新亦源鞋服云仓质检服务介绍',
      href: '/tuihuo-zhijian',
      label: '退货质检服务',
    },
  ],
  '10': [
    {
      sectionTitle: '单场 GMV 破亿，轻奢极简风女装在直播间爆发',
      href: '/zhibo-cangpei',
      label: '直播仓配服务',
    },
    {
      sectionTitle: '服装电商倒闭潮来袭：服装云仓或成破局关键',
      href: '/xiefu-yuncang',
      label: '鞋服云仓服务',
    },
    {
      sectionTitle: '物流革命：跨境电商如何借力服装云仓',
      href: '/kuajing-yuncang',
      label: '跨境鞋服云仓服务',
    },
  ],
  '11': [
    {
      sectionTitle: '2024 国际物流数字化生存报告：韧性、AI 与全球化新格局',
      href: '/#svc-logistics-cloud',
      label: '物流数字化',
    },
    {
      sectionTitle: '守护品质，智赢未来：新亦源助力服装企业排除风险',
      href: '/tuihuo-zhijian',
      label: '退货质检服务',
    },
  ],
  '12': [
    {
      sectionTitle: '中大型服装企业为何更适合新亦源云仓？',
      href: '/xiefu-yuncang',
      label: '鞋服云仓服务',
    },
    { sectionTitle: '服装质检研究方向总结', href: '/tuihuo-zhijian', label: '退货质检服务' },
    {
      sectionTitle: '2025 年 1–5 月中国物流运行分析',
      href: '/#svc-logistics-cloud',
      label: '物流数字化',
    },
  ],
  '13': [
    {
      sectionTitle: '从“爆单”到“崩盘”？——智能云仓时代下服装品牌大促仓储核心风控与战略升级',
      href: '/zhibo-cangpei',
      label: '直播仓配服务',
    },
    {
      sectionTitle: '从大阅兵到冠军仓：以整齐如一，铸就云仓标杆',
      href: '/xiefu-yuncang',
      label: '鞋服云仓服务',
    },
    { sectionTitle: '邦宝与新亦源云仓战略合作开仓仪式', href: '/cases', label: '合作案例' },
  ],
  '14': issue14RelatedNotes,
}

export function getWhitepaperRelatedNotes(issue: string): WhitepaperRelatedNote[] {
  return relatedNotes[issue] ?? []
}
