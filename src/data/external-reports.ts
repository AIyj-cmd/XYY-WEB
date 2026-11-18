export type ExternalReportId =
  | 'quality-training'
  | 'digital-wms'
  | 'campus-talk'
  | 'jmpt-recruitment-talk'
  | 'industry-profile'
  | 'aurorago-reprint'

export interface ExternalReport {
  id: ExternalReportId
  title: string
  category: string
  logo: {
    src: string
    alt: string
    width: number
    height: number
    surface?: 'college-blue'
  }
  publisher: string
  publishedAt?: string
  publishedLabel?: string
  summary: string
  url: string
}

export const EXTERNAL_REPORTS: Record<ExternalReportId, ExternalReport> = {
  'quality-training': {
    id: 'quality-training',
    title: '鞋服 QC 培训实践',
    category: '质检能力',
    logo: {
      src: '/images/external-reports/gz-logo.png',
      alt: '广检集团标识',
      width: 219,
      height: 48,
    },
    publisher: '广检集团',
    publishedAt: '2023-07-11',
    publishedLabel: '2023.07.11',
    summary:
      '广检集团报道，双方于 2023 年 7 月联合举办鞋服 QC 技能培训，内容包括理论讲解、实物操作与考试。',
    url: 'https://www.gzgjjt.cn/1777.html',
  },
  'digital-wms': {
    id: 'digital-wms',
    title: '仓储数字化合作案例',
    category: '数字化协同',
    logo: {
      src: '/images/external-reports/ittx-logo.svg',
      alt: '通天晓软件标识',
      width: 112,
      height: 44,
    },
    publisher: '通天晓软件',
    summary:
      '公开案例介绍了通天晓 WMS 与订单履约中心物流管理系统的协同，覆盖入库、库存、拣货与复核等作业环节。',
    url: 'https://www.ittx.com.cn/customer/67.html',
  },
  'campus-talk': {
    id: 'campus-talk',
    title: '校园宣讲与人才交流',
    category: '人才交流',
    logo: {
      src: '/images/external-reports/college-logo.png',
      alt: '广州华南商贸职业学院标识',
      width: 986,
      height: 322,
      surface: 'college-blue',
    },
    publisher: '广州华南商贸职业学院经济管理学院',
    publishedAt: '2026-07-05',
    publishedLabel: '2026.07.05',
    summary:
      '院校官网报道新亦源开展校园招聘宣讲，介绍岗位环境与员工培养安排，促进企业和物流专业学生交流。',
    url: 'https://jmxy.scbt.edu.cn/html/jmxy/jiaoxuekeyan1256/xiaoqihezuo1260/2073732573846130689.html',
  },
  'jmpt-recruitment-talk': {
    id: 'jmpt-recruitment-talk',
    title: '江门职院专场招聘宣讲',
    category: '人才交流',
    logo: {
      src: '/images/external-reports/jmpt-logo.webp',
      alt: '江门职业技术学院标识',
      width: 224,
      height: 112,
    },
    publisher: '江门职业技术学院经济管理学院',
    publishedAt: '2025-11-17',
    publishedLabel: '2025.11.17',
    summary:
      '2025 年 11 月 12 日，新亦源面向该院毕业生介绍仓储管理、供应链数据分析等岗位，并提供岗位匹配、简历优化和面试指导。',
    url: 'https://www.jmpt.edu.cn/info/1411/190801.htm',
  },
  'industry-profile': {
    id: 'industry-profile',
    title: '鞋服云仓与退货质检实践',
    category: '行业报道',
    logo: {
      src: '/images/external-reports/translog-logo.png',
      alt: 'TransLog 物流进化标识',
      width: 572,
      height: 293,
    },
    publisher: '物流进化',
    publishedAt: '2026-10-09',
    publishedLabel: '2026.10.09',
    summary:
      '物流进化通过与新亦源团队交流，介绍其专注鞋服云仓、建设退货质检体系及推进作业标准化的实践。',
    url: 'https://translog.cn/article/cmv0f12uq0036maoqpgqd65ph',
  },
  'aurorago-reprint': {
    id: 'aurorago-reprint',
    title: '鞋服云仓质检与品牌协同实践',
    category: '媒体转载',
    logo: {
      src: '/images/external-reports/aurorago-logo.webp',
      alt: '极光出海 AuroraGo 标识',
      width: 300,
      height: 54,
    },
    publisher: '极光出海（来源：物流进化）',
    publishedAt: '2026-10-08',
    publishedLabel: '2026.10.08',
    summary: '极光出海转载物流进化对新亦源的访谈，介绍退货质检、后整修复及品牌供应商协同管理实践。',
    url: 'https://www.aurorago.cn/?dx/1672.html',
  },
}

export const EXTERNAL_REPORT_LIST = Object.values(EXTERNAL_REPORTS)

export function externalReportAnchor(id: ExternalReportId) {
  return `external-report-${id}`
}
