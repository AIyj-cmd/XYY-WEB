import type { SiteLocale } from '@/i18n/routes'

const en = {
  hero: {
    eyebrow: 'ABOUT US',
    heading: 'About XINYIYUAN Supply Chain',
    subtitle: 'Every brand deserves professional fulfilment.',
    pauseVideo: 'Pause video',
    playVideo: 'Play video',
    unmuteVideo: 'Turn sound on',
    muteVideo: 'Mute video',
  },
  history: {
    introduction: [
      'Founded in Guangzhou in 2011, XINYIYUAN began with apparel logistics and fulfilment.',
      'In 2017, the company secured angel investment; in 2019, it established its apparel warehousing focus and operating procedures.',
    ],
  },
  explorer: {
    label: 'Explore XINYIYUAN',
    entries: [
      { id: 'history', number: '01', title: 'Our journey', eyebrow: 'HISTORY' },
      { id: 'warehouse', number: '02', title: 'Warehouse network', eyebrow: 'WAREHOUSE NETWORK' },
      { id: 'honors', number: '03', title: 'Credentials & honours', eyebrow: 'HONOURS' },
      { id: 'faq', number: '04', title: 'Frequently asked questions', eyebrow: 'FAQ' },
    ],
    dialogTitle: 'Explore XINYIYUAN',
    close: 'Close content panel',
  },
  footer: {
    label: 'About page footer',
    contact: 'XINYIYUAN contact information',
    backToTop: 'Back to top',
    copyright: (year: number) => `© ${year} Guangzhou XINYIYUAN Supply Chain Management Co., Ltd.`,
  },
}

const zhCN = {
  hero: {
    eyebrow: '关于我们',
    heading: '',
    subtitle: '',
    pauseVideo: '暂停视频',
    playVideo: '播放视频',
    unmuteVideo: '开启声音',
    muteVideo: '静音',
  },
  history: {
    introduction: [
      '新亦源主体创立于2011年，早期深耕鞋服物流与仓配服务；',
      '2017年获千万级天使投资；2019年完成战略定位，布局服装仓储中心并建立仓配服务SOP。',
    ],
  },
  explorer: {
    label: '浏览新亦源',
    entries: [
      { id: 'history', number: '01', title: '发展历程', eyebrow: 'HISTORY' },
      { id: 'warehouse', number: '02', title: '仓网布局', eyebrow: 'WAREHOUSE NETWORK' },
      { id: 'honors', number: '03', title: '资质与荣誉', eyebrow: 'HONORS' },
      { id: 'faq', number: '04', title: '常见问题', eyebrow: 'FAQ' },
    ],
    dialogTitle: '了解新亦源',
    close: '关闭内容层',
  },
  footer: {
    label: '关于页页脚',
    contact: '新亦源联系信息',
    backToTop: '返回顶部',
    copyright: (year: number) => `© ${year} 广州新亦源供应链管理有限公司`,
  },
}

export type AboutUi = typeof en

export function aboutUi(locale: SiteLocale = 'zh-CN'): AboutUi {
  return locale === 'en' ? en : zhCN
}
