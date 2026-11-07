import {
  homepageCopyMaxLength,
  homepageCopyValidationPattern,
} from '../../config/homepage-copy-validation.mjs'

const textField = (field, name, group, note) => {
  const maxLength = homepageCopyMaxLength(field)
  return {
    field,
    type: 'text',
    meta: {
      interface:
        field.includes('_subtitle') || field.includes('_description') ? 'input-multiline' : 'input',
      width: 'full',
      group,
      note: `${name}。${note}`,
      validation: {
        [field]: {
          _regex: homepageCopyValidationPattern(maxLength),
        },
      },
      validation_message: `仅支持不超过 ${maxLength} 个字符的纯文本；公开业务数字请维护在审核数据中。`,
    },
    schema: { is_nullable: true },
  }
}

const group = (field, name) => ({
  field,
  type: 'alias',
  meta: {
    special: ['alias', 'no-data', 'group'],
    interface: 'group-detail',
    options: { start: 'open' },
    note: name,
  },
})

const localeFields = (locale, label) => {
  const prefix = `${locale}_`
  const heroGroup = `${prefix}homepage_hero_copy`
  const ctaGroup = `${prefix}homepage_cta_copy`
  return {
    aliases: [
      group(heroGroup, `${label}首页首屏文案`),
      group(ctaGroup, `${label}首页底部咨询文案`),
    ],
    fields: [
      textField(
        `${prefix}hero_title_first`,
        '主标题第一行',
        heroGroup,
        '不填则前台留空；不可填写公开业务数字或换行。'
      ),
      textField(
        `${prefix}hero_title_second`,
        '主标题第二行',
        heroGroup,
        '不填则前台留空；不可填写公开业务数字或换行。'
      ),
      textField(
        `${prefix}hero_subtitle`,
        '首屏副标题',
        heroGroup,
        '不填则前台留空；不可填写公开业务数字或换行。'
      ),
      textField(
        `${prefix}hero_contact_label`,
        '主按钮文字',
        heroGroup,
        '只改按钮文字，既有咨询链接保持不变。'
      ),
      textField(
        `${prefix}hero_services_label`,
        '次按钮文字',
        heroGroup,
        '只改按钮文字，既有服务链接保持不变。'
      ),
      textField(
        `${prefix}cta_heading_first`,
        '咨询标题第一行',
        ctaGroup,
        '不填则前台留空；不可填写公开业务数字或换行。'
      ),
      textField(
        `${prefix}cta_heading_second`,
        '咨询标题第二行',
        ctaGroup,
        '不填则前台留空；不可填写公开业务数字或换行。'
      ),
      textField(
        `${prefix}cta_description`,
        '咨询说明',
        ctaGroup,
        '不填则前台留空；不可填写公开业务数字或换行。'
      ),
      textField(
        `${prefix}cta_action_label`,
        '咨询按钮文字',
        ctaGroup,
        '只改按钮文字，既有咨询链接保持不变。'
      ),
    ],
  }
}

const zh = localeFields('zh', '中文')
const en = localeFields('en', '英文')

export const HOMEPAGE_COPY_FIELDS = [...zh.fields, ...en.fields]
export const HOMEPAGE_COPY_ALIASES = [...zh.aliases, ...en.aliases]
export const HOMEPAGE_COPY_FIELD_NAMES = HOMEPAGE_COPY_FIELDS.map(({ field }) => field)
