'use strict';

/* Local-device holiday detection for the launcher UI. */
(function () {
  function lunar(d) {
    try {
      const parts = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { month: 'numeric', day: 'numeric' }).formatToParts(d);
      const month = Number((parts.find((p) => p.type === 'month') || {}).value);
      const day = Number((parts.find((p) => p.type === 'day') || {}).value);
      return month && day ? { month, day } : null;
    } catch { return null; }
  }

  function nthWeekday(d, month, weekday, n) {
    if (d.getMonth() !== month) return false;
    const first = new Date(d.getFullYear(), month, 1);
    const offset = (weekday - first.getDay() + 7) % 7;
    return d.getDate() === 1 + offset + (n - 1) * 7;
  }

  const list = [
    { id: 'newyear', name: '元旦', greeting: '新年快乐', icon: '新', note: '新的一年，愿你继续向前。', fixed: [1, 1] },
    { id: 'valentine', name: '情人节', greeting: '情人节快乐', icon: '心', note: '愿你被温柔以待。', fixed: [2, 14] },
    { id: 'women', name: '妇女节', greeting: '节日快乐', icon: '她', note: '致敬每一位了不起的她。', fixed: [3, 8] },
    { id: 'spring', name: '春节', greeting: '春节快乐', icon: '春', note: '新春安康，万事顺意。', lunar: [1, 1] },
    { id: 'lantern', name: '元宵节', greeting: '元宵节快乐', icon: '灯', note: '月圆人圆，灯火可亲。', lunar: [1, 15] },
    { id: 'qingming', name: '清明节', greeting: '清明安康', icon: '清', note: '慎终追远，珍惜当下。', days: [[4, 4], [4, 5]] },
    { id: 'labor', name: '劳动节', greeting: '劳动节快乐', icon: '劳', note: '向每一位劳动者致敬。', fixed: [5, 1] },
    { id: 'mother', name: '母亲节', greeting: '母亲节快乐', icon: '爱', note: '记得对妈妈说一声谢谢。', custom: (d) => nthWeekday(d, 4, 0, 2) },
    { id: 'children', name: '儿童节', greeting: '儿童节快乐', icon: '童', note: '愿你永远保有好奇心。', fixed: [6, 1] },
    { id: 'father', name: '父亲节', greeting: '父亲节快乐', icon: '父', note: '记得陪爸爸说说话。', custom: (d) => nthWeekday(d, 5, 0, 3) },
    { id: 'dragonboat', name: '端午节', greeting: '端午安康', icon: '粽', note: '粽叶飘香，平安顺遂。', lunar: [5, 5] },
    { id: 'teachers', name: '教师节', greeting: '教师节快乐', icon: '师', note: '感谢每一位引路人。', fixed: [9, 10] },
    { id: 'midautumn', name: '中秋节', greeting: '中秋快乐', icon: '月', note: '但愿人长久，千里共婵娟。', lunar: [8, 15] },
    { id: 'national', name: '国庆节', greeting: '国庆节快乐', icon: '国', note: '愿山河锦绣，国泰民安。', fixed: [10, 1] },
    { id: 'double9', name: '重阳节', greeting: '重阳安康', icon: '菊', note: '敬老爱老，岁岁安康。', lunar: [9, 9] },
    { id: 'halloween', name: '万圣节', greeting: '万圣节快乐', icon: '南', note: '今晚适合一点点冒险。', fixed: [10, 31] },
    { id: 'thanksgiving', name: '感恩节', greeting: '感恩节快乐', icon: '恩', note: '谢谢一路同行的你。', custom: (d) => nthWeekday(d, 10, 4, 4) },
    { id: 'memorial', name: '南京大屠杀死难者国家公祭日', greeting: '铭记历史 · 珍爱和平', icon: '念', note: '缅怀遇难同胞，珍爱和平。', fixed: [12, 13], memorial: true },
    { id: 'christmas', name: '圣诞节', greeting: '圣诞快乐', icon: '诞', note: '愿平安与温暖常在。', fixed: [12, 25] },
    { id: 'springeve', name: '除夕', greeting: '除夕快乐', icon: '夕', note: '辞旧迎新，阖家团圆。', custom: (d) => { const x = lunar(new Date(d.getTime() + 86400000)); return !!x && x.month === 1 && x.day === 1; } },
    { id: 'xiaonian-n', name: '小年（北方）', greeting: '小年快乐', icon: '年', note: '小年到，年味浓。', lunar: [12, 23] },
    { id: 'xiaonian-s', name: '小年（南方）', greeting: '小年快乐', icon: '年', note: '小年到，年味浓。', lunar: [12, 24] },
    { id: 'aprilfools', name: '愚人节', greeting: '愚人节快乐', icon: '趣', note: '轻松一下，别当真。', fixed: [4, 1] },
    { id: 'zhongkao', name: '中考', greeting: '中考加油', icon: '中', note: '沉着应考，落笔生花。', days: [[6, 15], [6, 16], [6, 17]] },
    { id: 'gaokao', name: '高考', greeting: '高考加油', icon: '高', note: '愿你合上笔盖时，有战士收刀入鞘的骄傲。', days: [[6, 7], [6, 8]] },
    { id: 'hk', name: '香港回归纪念日', greeting: '庆祝香港回归', icon: '归', note: '1997 年 7 月 1 日，香港回归祖国。', fixed: [7, 1] },
    { id: 'mo', name: '澳门回归纪念日', greeting: '庆祝澳门回归', icon: '归', note: '1999 年 12 月 20 日，澳门回归祖国。', fixed: [12, 20] },
    { id: 'victory', name: '中国人民抗日战争胜利纪念日', greeting: '铭记历史 · 珍爱和平', icon: '和', note: '1945 年 9 月 3 日，中国人民抗日战争胜利。', fixed: [9, 3] },
    { id: 'newyearseve', name: '跨年夜', greeting: '新年快乐', icon: '跨', note: '和这一年好好告别。', fixed: [12, 31] }
  ];

  function current(d = new Date()) {
    const m = d.getMonth() + 1;
    const day = d.getDate();
    const l = lunar(d);
    for (const h of list) {
      let hit = false;
      if (h.fixed) hit = m === h.fixed[0] && day === h.fixed[1];
      else if (h.days) hit = h.days.some((x) => m === x[0] && day === x[1]);
      else if (h.lunar && l) hit = l.month === h.lunar[0] && l.day === h.lunar[1];
      else if (h.custom) hit = h.custom(d);
      if (hit) {
        return { ...h, date: d, dateLabel: d.getFullYear() + '-' + String(m).padStart(2, '0') + '-' + String(day).padStart(2, '0') };
      }
    }
    return null;
  }

  window.EMCL_HOLIDAYS = { current, list };
})();
