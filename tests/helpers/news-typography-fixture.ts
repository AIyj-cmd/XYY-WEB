import { readFileSync } from 'node:fs'
import { listCoverImageId } from './english-news-fixture'

export function loadNewsArticleLiveBody(filePath: string) {
  const html = readFileSync(filePath, 'utf8')
  const match = html.match(/<div class="news-article-body[^>]*>([\s\S]*?)<\/div><footer/)
  if (!match) throw new Error(`news article sample body not found: ${filePath}`)
  return match[1].replace(/<img\b[^>]*>/gi, (image) =>
    image
      .replace(/\s(?:src|srcset|sizes)="[^"]*"/gi, '')
      .replace('<img', `<img src="https://56xyy.com/assets/${listCoverImageId}"`)
  )
}

const bodyText =
  '退货二次销售的三笔账，权重和算法先看这张表。三笔账算清楚，退货就不再是纯成本，而是能变回销售额的库存。'

export const semanticBody = `
  <h1 class="cjk">退货二次销售的价值账</h1>
  <p class="cjk">${bodyText}</p>
  <h2 class="cjk">三笔账的权重与算法</h2>
  <p class="cjk">正文段落应有清晰的行距和段间距。</p>
  <h3>质检与二次上架</h3>
  <p>请查看 <a href="/contact">咨询页面</a>，并注意 <strong>加粗</strong>、<em>斜体</em> 和 <code>status=published</code>。长链接 <a href="/contact">https://56xyy.com/contact/returns-refurbishment-resale-value-with-a-deliberately-long-slug-for-mobile-wrapping</a> 也应可读。</p>
  <h4>处理步骤</h4>
  <ul><li>拆包<ul><li>核对商品</li><li>记录瑕疵</li></ul></li><li>修复</li></ul>
  <h5>时效要求</h5>
  <ol><li>四小时拆包</li><li>十二小时质检</li><li>二十四小时上架</li></ol>
  <h6>运营备注</h6>
  <blockquote>把退货当成可以重新算账的库存。</blockquote>
  <pre><code>returnInventory.relist({ inventoryId: 'returns-refurbishment-resale-value-with-a-long-code-token' })</code></pre>
`
