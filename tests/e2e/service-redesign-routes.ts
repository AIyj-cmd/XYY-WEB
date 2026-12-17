export interface RedesignRouteExpectation {
  page: string
  video: string
  faq: string
  required: readonly (readonly [string, number])[]
}

export const REDESIGN_ROUTE_EXPECTATIONS = new Map<string, RedesignRouteExpectation>([
  [
    '/tuihuo-zhijian',
    {
      page: '.returns-page',
      video: '.apparel-panorama video',
      faq: '.footwear-faq details',
      required: [['.returns-grades__table [role="listitem"]', 4]],
    },
  ],
  [
    '/houzheng-xiufu',
    {
      page: '.repair-page',
      video: '.repair-film video',
      faq: '.footwear-faq details',
      required: [
        ['.repair-page [data-redesign-feature]', 6],
        ['.repair-workshop__zones span', 9],
      ],
    },
  ],
  [
    '/kuajing-yuncang',
    {
      page: '.crossborder-page',
      video: '.crossborder-hero video',
      faq: '.footwear-faq details',
      required: [['[data-redesign-feature]', 6]],
    },
  ],
  [
    '/huanan-xiefu-yuncang',
    {
      page: '.south-page',
      video: '.south-hero video',
      faq: '.footwear-faq details',
      required: [
        ['.south-warehouse-city li', 9],
        ['.south-business .south-business__lanes article', 3],
        ['.south-page [data-redesign-feature]', 6],
      ],
    },
  ],
  [
    '/huadong-xiefu-yuncang',
    {
      page: '.east-page',
      video: '.east-hero video',
      faq: '.footwear-faq details',
      required: [
        ['.east-warehouses article', 3],
        ['.east-page [data-redesign-feature]', 6],
      ],
    },
  ],
  [
    '/zhibo-cangpei',
    {
      page: '.live-page',
      video: '.live-hero video',
      faq: '.live-faq details',
      required: [
        ['.live-stages__list article', 3],
        ['.live-page [data-redesign-feature]', 6],
      ],
    },
  ],
  [
    '/b2b-mendian-cangpei',
    {
      page: '.b2b-page',
      video: '.b2b-hero video',
      faq: '.b2b-faq details',
      required: [
        ['.b2b-distribution .b2b-distribution__objects > article', 3],
        ['.b2b-page [data-redesign-feature]', 6],
        ['.b2b-story > .b2b-section', 5],
      ],
    },
  ],
])

export const warehouseRows = [
  '黄埔仓广东省广州市黄埔区果园一路2号',
  '兴泰仓（番禺仓）广东省广州市番禺区石楼镇华山路2号',
  '增城市中心仓暂不公布',
  '智谷仓东莞市常平镇多宝路2号常平智谷',
  '朗州仓东莞市常平镇朗洲村鸿腾缘工业园',
  '桥头仓东莞市桥头镇多宝路2号常平桥头',
  '云谷仓东莞市常平镇工业二横路5号',
  '宏盛仓（佛山仓）广东省佛山市三水区大塘镇大塘园区园东一路',
  '四会仓（肇庆仓）肇庆市四会市东城街道唯品会物流园20号库',
]
