import { getClaimText } from '@/lib/claims'

const homeClaim = (key: Parameters<typeof getClaimText>[0]) => getClaimText(key, 'home')

export const HOME_FAQS = [
  {
    contentKey: 'faq-home-01',
    q: '广州新亦源供应链管理有限公司是做什么的？',
    a: '广州新亦源供应链管理有限公司（简称新亦源）始于2011年，专注鞋服供应链服务，主营三大核心业务：鞋服质检中心、鞋服仓配中心（CDC中心仓、RDC区域仓、FDC产地仓三级仓网）与商圈寄件平台“运到”。支持B2C电商、B2B门店补货与O2O多渠道履约，并可按品牌需求配置入库质检、退货修复与系统对接方案。',
  },
  {
    contentKey: 'faq-home-02',
    q: '新亦源有多少仓库？分别分布在哪里？',
    a: `新亦源直营仓储${homeClaim('warehouseArea')}，在华南珠三角与华东长三角布局12个直营仓点，包括广州黄埔仓、番禺兴泰仓、增城市中心仓、东莞智谷仓、朗州仓、桥头仓、东莞云谷仓、佛山宏盛仓、肇庆仓，以及昆山花桥仓、上海青浦汇金仓与合肥联亚仓，并按项目协同华中产地仓资源。实际启用仓点与仓容以双方确认方案为准。`,
  },
  {
    contentKey: 'faq-home-03',
    q: '服装退货质检要多久才能二次上架？',
    a: `新亦源退货质检与二次上架整体时效为${homeClaim('returnTurnaround')}，仓内平均拆包4小时、质检12小时，覆盖入库登记、拆包核对、质检分级、清洁修复与二次上架全流程。具体分级规则、大促高峰及批量退件处置标准以双方合同约定为准。`,
  },
  {
    contentKey: 'faq-home-04',
    q: '新亦源的瑕疵修复能力怎么样？',
    a: `新亦源按AQL标准可识别7大类${homeClaim('recognizableAnomalies')}鞋服异常，设有9个专业修复专区（自动熨烫、手工熨烫、异味晾晒、手工清污、配饰修复、缝补、鞋类修复、干湿洗、补换标识），瑕疵修复成功率${homeClaim('repairSuccessRate')}，修复完成后统一按品牌标准二次复检。`,
  },
  {
    contentKey: 'faq-home-05',
    q: '新亦源一年能质检多少件服装？单仓发货峰值是多少？',
    a: `根据新亦源运营统计，全年退货质检量${homeClaim('returnInspectionAnnual')}、新货质检量${homeClaim('newGoodsInspectionAnnual')}，实际单仓单日运营峰值可达${homeClaim('singleWarehousePeak')}，发货准确率${homeClaim('shippingAccuracy')}、库存准确率${homeClaim('inventoryAccuracy')}，具体统计范围与服务指标以经营记录及项目方案为准。`,
  },
  {
    contentKey: 'faq-home-06',
    q: '新亦源服务多少品牌和门店？如何获取方案和报价？',
    a: `新亦源合作品牌${homeClaim('partnerBrands')}，服务门店${homeClaim('servedStores')}，覆盖城市${homeClaim('coveredCities')}，管理SKU ${homeClaim('managedSkus')}。如需仓配或质检报价，可通过官网联系页面提交品类、SKU数量、日均单量、渠道与仓网需求，团队将评估并出具项目方案。`,
  },
]
