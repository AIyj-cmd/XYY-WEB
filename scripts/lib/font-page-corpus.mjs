// Performance hints from XYY-20261105-05's isolated offline production render (2026-11-05).
// Routes: /, /en, /about, /en/about; desktop 1440x900; existing font-family unchanged.
// Collected rendered text nodes with layout rectangles and CSS pseudo-element content.
// CSS weights <=500 select 400; weights >=600 select 900. These are glyph inventories,
// not business copy or CMS data. After copy/style changes, repeat the desktop resource
// audit and rebuild these inventories from rendered text. Unlisted glyphs remain covered
// by the automatically collected source corpus, in bounded remainder shards.
export const pageFontCorpus = {
  400: {
    home: ' "%+,-./0123456789:;ABCDEFGHIJKLMNOPQRSTUVWXYabcdefghijklmnopqrstuvwxyz©²·–、。《》㎡一万三上下不与专世业东个中丰为主之九书了二于云交亦产京人亿从仓付代以们件价企优伙会传估伴位低体作你使例供促保信修值储元克入全公共关其具内冬决况准减出分列则创利别到制前力功加务动包化匹区华协单南即厂原及双发取口可台号司合同名后向周和咨品售唯商回因园围国在圳场均块坡型城埔域基境增处备复夏外多大天头奇奖奢女妆妮始子字存季学安完官定实客宫家容宾寄对尊小少尚尺居展履岁峰州工差已巴市师常平年并幸幻广库应店废度廷建开异式当录形律得心快态性总息情慧成我或战截户所打执批承抖护报拆拍拣拨持按损换据排接控推提揽播操支收效数整料斩新方施旗无日时明春是景智曾最有服期本术机权材条来极构果架查标校样核根格案梳检棉榜模次欧款正步比求沟波注泰洁洛洲活流海涉涵深清渠源漏潮点焦照牌物特状独猫率玛玩环现球理瑕生用由电留略疵白百的皮监盖盘目直相省看真知码础确示社离秋种积程稳立站端等签简管箱类粤精系约级纪线细经结绕络统综网置美而耗职联聚能自至致舰色艺节范茜获菲营融行街衣补表装要覆规解警计订认讨让议记论设评识诚话询说调负货质费资赖赢超距跟跨路踪轨转轻载输达运返还进连迹退适逆通造道部都配重量铺链销锁错长门闭间队际降限除险零需面鞋音页项顺预领颜风饰首验高麻黄（），：；｜',
    about:
      ' +,-.012345678ABCDEFGHIKLMNPQRSTUVWXYabcdefghijklmnopqrstuvwxyz©·’“”→、。一万上与专业东个中为举书了于云交亦人介从仓以们件企伙伴伸位体作例供促保信修值停储像入公共关其养内准击创利到前力办务动包化区医华协单南及双发台号司合同后员周和品商回团园围圈垂城埔域培境增备复外大天妆媒子字存学安完官实客宣家容寄尊局居展履岗州工市布常平年广库应店延建开影得心快态总息您悬慧成我战户所才技护报招拣括排推提播操放效数整新方日明是晓智最月有服机权来构果查标校核案检求注流济消源潮点照片牌物率玩环理生用电留略白的皮盖目直相省看真等简管箱粤系约线绍经绕统网美考职联聘能自至节荣药行要覆见解誉订认让训讲论设识试诚说货质贸资赖赢足跨路践转软过运进迹退通造道部配重链长门问阅队防限院集需鞋页顾领题首高黄，：',
  },
  900: {
    home: ' %&()+,-./0123456789:;?ABCDEFGHIKLMNOPQRSTUVWXYabcdefghijklmnopqrstuvwxyz|~²·×–•→、㎡一万上下不与专业个中主么了二于云些亦亿什从仓代以们件价企优会传体何作你使例供促修值储入全公六共关内再决准出分判别到力务势包化匹区协单及发取口只可台司合同向否周命和品哪售唯商回团国圈地场址块型城培基境处复外多大天头套女如字存实客家寄对小尚属履市师常平年幸广库应店度开异式径很心快念态恒想愿懂我执承技抖报拣择持挂按据掌接控提握播支收散数文断新方时明是晓普景智更曼有服期杂条来架查标核格案梳检棉模次正步比波注活流深渠温源灵牌物状猫率环理瑕生用由电界疵的监盖盘直看真码础确种程站端签管类系约级线经络统继续网置美而耕联能茵获营行衣表装要覆见观规视解警计订认让训讲设证识话说调货质贴费资起越跨路践软输运还这退适逆选透通速道部配里链销门闭问队际限难集零需面鞋音预题饰验高麻＋，：？｜',
    about:
      ' &,.0123456:?ABCDEFHIKLMNOPQRSTUVWXYabcdefghijklmnopqrstuvwy·×↗一与专业个中于交亦人仓们价企使供值入关出力务化协历原发口同命品地址字局展布帧常应快念愿我才报数文新是景有服查检每注流源牌理用的看程系继续网联能荣行见观誉让货质资速道都配链问题，：',
  },
}
