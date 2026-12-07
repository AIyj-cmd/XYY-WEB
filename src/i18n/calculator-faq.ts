import benchmarks from '@/lib/calculator/benchmarks.json'
import { returnRestockingHours } from '@/lib/calculator/model'

const { dailyRate } = benchmarks.returnDepreciation
const dailyLossRange = `${dailyRate.min * 100}%–${dailyRate.max * 100}%`

export const calculatorFaq = {
  zh: [
    {
      q: '如何用实际面积和订单量计算仓库坪效？',
      a: '用日均出库单量除以作业面积，单位是单／平方米／天。比较淡季与大促时，两次都要计入同样的区域，例如都把退货质检区算在内。若仓库为旺季预留了场地，可分别用全年日均单量和大促日单量计算，观察同一面积的利用情况。',
    },
    {
      q: '退货延迟上架损耗如何估算？',
      a: `月退货货值按月订单量 × 退货率 × 客单价计算。您自己的仓库或服务商与新亦源云仓采用相同的示例每日贬值率（${dailyLossRange}）。月退货货值乘以每日贬值率，再乘以各自上架小时数除以 24，得到各自月货值贬值。新亦源云仓按签收、质检到重新上架 ${returnRestockingHours} 小时计算。仅当您的耗时较长时，差额计为可能少损失的货值，否则为零。全年结果假设连续 12 个月的订单和退货情况相同。`,
    },
    {
      q: '挂装和叠装的专项成本应如何比较？',
      a: '把两种存储方式的场地、货架或挂杆、包装和人工费用，分别除以同期处理件数，比较每件成本。申请核价时提供挂装占比、件单比和整烫要求，可帮助核实哪些工序产生了额外费用。',
    },
    {
      q: '退货率升高时，怎样判断质检人手是否够用？',
      a: '用每天可投入质检的总工时乘以实测每小时检验件数，得到日处理能力，再与每天实际到仓的退货件数比较。到仓件数持续超过处理能力时，待检商品会积压。若待检量稳定但上架仍慢，可另查返修或重新入库环节。',
    },
    {
      q: '为什么测算结果是区间，能直接用于报价吗？',
      a: '两种模式均采用示例费率，按日订单量分段累进计费并乘以 365 天。年度差额下限为自建仓下限减云仓上限，上限为自建仓上限减云仓下限。实际价格需结合配送范围和具体工序专项核价。',
    },
  ],
  en: [
    {
      q: 'How can I calculate warehouse productivity from my own area and order volume?',
      a: 'Divide average daily outbound orders by operating floor area to get orders per square metre per day. Count the same areas each time, including the returns inspection area if you use it. For a warehouse that reserves space for peak season, compare average and peak daily orders against the same floor area.',
    },
    {
      q: 'How is the loss from delayed return restocking estimated?',
      a: `Monthly returned stock value equals monthly orders × return rate × average order value. For your warehouse or provider and XINYIYUAN fulfilment, multiply this value by the same illustrative daily depreciation rate of ${dailyLossRange} and each turnaround in hours divided by 24. XINYIYUAN uses ${returnRestockingHours} hours from receipt through inspection to restocking. The potential value preserved is the difference only when your turnaround is longer. Otherwise it is zero. The annual estimate assumes the same order and return volumes for 12 months.`,
    },
    {
      q: 'How should hanging and folded storage costs be compared?',
      a: 'For each method, add up space, racks or rails, packaging and labour costs, then divide by the number of items handled in the same period. Include the share of items stored on hangers, items per order and pressing requirements when requesting a quote.',
    },
    {
      q: 'Can the inspection team keep up when the return rate rises?',
      a: 'Multiply the team’s available inspection hours per day by the measured number of items inspected per hour. Compare this daily capacity with the number of returned items arriving. A backlog builds when arrivals consistently exceed capacity. If inspections keep up but restocking is slow, check time spent on repairs and returning items to inventory.',
    },
    {
      q: 'Why are results shown as ranges, and are they a quote?',
      a: 'Both models use illustrative per-order rates applied progressively to daily volume and multiplied by 365. The lower annual difference subtracts the cloud upper estimate from the in-house lower estimate. The upper difference subtracts the cloud lower estimate from the in-house upper estimate. Actual prices depend on delivery coverage and the services required.',
    },
  ],
}
