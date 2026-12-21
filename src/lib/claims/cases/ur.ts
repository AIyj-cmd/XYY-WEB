import { publishedWarehouseStats } from './warehouse-stats'
import { caseClaim, publishedSource } from './shared'

const stat = publishedWarehouseStats('ur')

export const UR_CASE_CLAIMS = {
  urInventory: stat(0, 'total_inventory', 2600000),
  urSkus: stat(1, 'sku_count', 130000),
  urWarehouseArea: stat(2, 'warehouse_area', 100000),
  urDailyInbound: stat(3, 'daily_inbound', 60000),
  urPeakB2c: stat(4, 'peak_b2c', 100000),
  urDailyB2c: stat(5, 'average_daily_b2c', 50000),
  urDailyB2b: stat(6, 'average_daily_b2b', 20000),
  urDailyReturns: stat(7, 'average_daily_returns', 30000),
  urFlagshipGrowth: caseClaim(
    'ur_flagship_store_growth',
    '116',
    116,
    '%',
    'UR official flagship-store year-on-year growth during a Tmall Super Brand Day',
    publishedSource('ur', 'case_description')
  ),
  urGlobalStores: caseClaim(
    'ur_global_store_count',
    '400+',
    400,
    'stores',
    'UR global retail-store count',
    publishedSource('ur', 'case_description')
  ),
  urMidYearRank: caseClaim(
    'ur_mid_year_womenswear_rank',
    'first in womenswear across Tmall, Douyin and JD',
    '榜首',
    '',
    'UR womenwear rank during the mid-year promotion',
    publishedSource('ur', 'case_description')
  ),
  urCooperationSince: caseClaim(
    'ur_cooperation_since',
    '2017',
    2017,
    '',
    'UR cooperation start year',
    publishedSource('ur', 'tags[0]')
  ),
} as const
