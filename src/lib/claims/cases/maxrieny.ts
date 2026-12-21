import { publishedWarehouseStats } from './warehouse-stats'
import { caseClaim, publishedSource } from './shared'

const stat = publishedWarehouseStats('maxrieny')

export const MAXRIENY_CASE_CLAIMS = {
  maxrienyInventory: stat(0, 'total_inventory', 900000),
  maxrienySkus: stat(1, 'sku_count', 17000),
  maxrienyWarehouseArea: stat(2, 'warehouse_area', 12000),
  maxrienyDailyInbound: stat(3, 'daily_inbound', 20000),
  maxrienyDailyB2c: stat(4, 'average_daily_b2c', 12000),
  maxrienyPeakB2c: stat(5, 'peak_b2c', 75000),
  maxrienyDailyB2b: stat(6, 'average_daily_b2b', 11000),
  maxrienyPeakB2b: stat(7, 'peak_b2b', 60000),
  maxrienyAudienceAge: caseClaim(
    'maxrieny_audience_age_range',
    '28–38',
    '28–38',
    'years old',
    'MAXRIENY audience age range',
    publishedSource('maxrieny', 'case_description')
  ),
  maxrienySpringSummerPrice: caseClaim(
    'maxrieny_spring_summer_price_range',
    'CNY 800–3,500',
    '800–3500',
    '',
    'MAXRIENY spring and summer product price range',
    publishedSource('maxrieny', 'case_description')
  ),
  maxrienyAutumnWinterPrice: caseClaim(
    'maxrieny_autumn_winter_price_range',
    'CNY 1,000–4,500',
    '1000–4500',
    '',
    'MAXRIENY autumn and winter product price range',
    publishedSource('maxrieny', 'case_description')
  ),
} as const
