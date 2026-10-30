import { CLAIM_TEXT as C } from '@/lib/claims'
import {
  withLegacyShippingSlaFaqs,
  withLegacyShippingSlaSource,
  withLegacyShippingSlaStats,
  type EnglishServiceSource,
} from './service-sources'
import { LIVE_ENGLISH_CONTENT, LIVE_ENGLISH_FAQS } from './service-translations-live'

// Frozen reviewed source: changes to Chinese configuration must be reviewed separately.
export const LIVE_ENGLISH_SOURCE: EnglishServiceSource = {
  source: {
    title: '直播电商仓配｜爆单弹性、库存同步与退货处理｜新亦源',
    description: `新亦源直播电商仓配支持多平台订单协同，以弹性产能应对爆单，实际单仓单日峰值${C.singleWarehousePeak}，${C.shippingSla}，并提供退货质检与二次上架。`,
    eyebrow: '直播电商仓配 · 爆单弹性 + 多平台实时同步',
    h1: '直播电商仓配：应对爆单、库存与退货',
    h1sub: '多平台订单协同与弹性履约',
    stats: [
      {
        stat: `${C.singleWarehousePeak}`,
        label: '单仓峰值',
        sub: '动态人力池小时级调配',
      },
      {
        stat: '当日推单',
        label: '揽收安排',
        sub: '当日揽收，具体以合同约定为准',
      },
      {
        stat: `${C.inventoryAccuracy}`,
        label: '库存准确率',
        sub: 'RFID+多平台实时同步',
      },
      {
        stat: '主流平台',
        label: '直播电商协同',
        sub: '接口范围按项目确认',
      },
    ],
    features: [
      {
        title: '爆单弹性产能',
        desc: `直播大场前提前预排班，动态人力池支持小时级调配，单仓峰值${C.singleWarehousePeak}。`,
      },
      {
        title: '多平台库存同步',
        desc: '可按项目与直播平台或品牌系统对接订单和库存，降低因库存更新不及时造成的超卖风险；接口可用范围以联调结果为准。',
      },
      {
        title: '波次分配',
        desc: '直播出单后由系统生成作业波次，结合RFID定位和复核流程组织批量拣货，具体产能按场次计划确认。',
      },
      {
        title: `${C.shippingSla}`,
        desc: `${C.shippingSla}`,
      },
      {
        title: '高退货率快速处理',
        desc: `直播电商退货就近回收至广州/华南仓，${C.returnTurnaround}内完成拆包核对、质检分级、修复整理、二次上架，快速补充可售库存。`,
      },
      {
        title: '代播机构专属方案',
        desc: '针对MCN机构和代播服务商提供多品牌共仓方案，按品牌独立分区管理，系统权限隔离，单独出库单和报表，满足多客户管理需求。',
      },
    ],
    breadcrumbLabel: '直播电商仓配',
    heroDesc: `新亦源直播电商仓配以弹性产能和多平台库存同步为核心，支持主流直播电商平台；动态人力池支持小时级调配，单仓峰值${C.singleWarehousePeak}，帮助直播品牌和代播机构稳定履约。`,
    imgSrc: '/w-live-commerce.webp',
    imgAlt: '直播电商仓配 — 直播爆单弹性发货',
    contentDesc: `适合主流直播电商平台的服饰主播和品牌自播团队。直播订单集中、多平台库存同步和退货处理是主要难点。新亦源以动态人力池支持小时级调配，可按项目实时同步库存、降低超卖风险，退货质检与二次上架${C.returnTurnaround}完成。`,
    featuresLabel: '直播仓配核心能力',
  },
  english: LIVE_ENGLISH_CONTENT,
  sourceFaqs: [
    {
      q: '直播仓配和普通电商仓配有什么不同？',
      a: '主要差异在三点：①直播订单可能短时间集中，需要仓库具备弹性扩产能力；②库存同步要求更高，需要减少平台库存与仓内实物库存的时间差；③退货处理通常需要与正向履约协同。新亦源围绕产能、库存和退货建立相应流程。',
    },
    {
      q: '新亦源支持哪些直播平台的仓配对接？',
      a: '支持主流直播电商平台，可按项目评估订单、库存、发货与退货数据对接。平台授权、接口可用性、字段范围和联调周期以项目确认及平台当前规则为准。',
    },
    {
      q: '遇到直播大场爆单，仓库能应对吗？',
      a: `可以按场次评估。新亦源在大促或直播前根据预测货量安排仓容、人力、包材和物流通道，并通过动态人力池、多仓协同和波次作业扩充产能；实际单仓单日峰值${C.singleWarehousePeak}。品牌应尽早提供场次和备货计划，以便确认项目保障方案。`,
    },
    {
      q: '直播间超卖了怎么处理？',
      a: `超卖可能来自库存同步延迟、平台活动占用、取消回补或人工调整等因素。项目可通过库存同步、订单校验、库存预警和异常拦截降低风险；当前公开的库存准确率为${C.inventoryAccuracy}。异常处置方式按平台规则和双方项目方案执行。`,
    },
    {
      q: 'MCN机构或代播服务商可以用新亦源做多品牌仓配吗？',
      a: '可以。新亦源为MCN机构和代播服务商提供多品牌共仓方案：①各品牌独立分区存储，互不混仓；②系统账号权限隔离，每个品牌只能看自己的库存和订单；③独立出库单和账单，对账清晰；④支持代播机构统一结算，也支持各品牌方分别结算。具体方案根据品牌数量和SKU规模定制。',
    },
  ],
  englishFaqs: LIVE_ENGLISH_FAQS,
}

LIVE_ENGLISH_SOURCE.legacySources = [
  withLegacyShippingSlaStats(LIVE_ENGLISH_SOURCE.source),
  withLegacyShippingSlaSource(LIVE_ENGLISH_SOURCE.source),
]
LIVE_ENGLISH_SOURCE.legacySourceFaqs = withLegacyShippingSlaFaqs(LIVE_ENGLISH_SOURCE.sourceFaqs)
