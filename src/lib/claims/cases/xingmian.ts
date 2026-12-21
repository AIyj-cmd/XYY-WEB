import { publishedWarehouseStats } from './warehouse-stats'

const stat = publishedWarehouseStats('xingmian')

export const XINGMIAN_CASE_CLAIMS = {
  xingmianInventory: stat(0, 'total_inventory', 3700000),
  xingmianSkus: stat(1, 'sku_count', 5000),
  xingmianWarehouseArea: stat(2, 'warehouse_area', 25000),
  xingmianDailyInbound: stat(3, 'daily_inbound', 50000),
  xingmianDailyB2c: stat(4, 'average_daily_b2c', 60000),
  xingmianPeakB2c: stat(5, 'peak_b2c', 100000),
  xingmianDailyReturns: stat(6, 'average_daily_returns', 15000),
} as const
