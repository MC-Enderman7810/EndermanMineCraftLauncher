/* Local-device holiday detection for the public homepage.
   Uses the visitor's own calendar/timezone, never a server clock. */
(function () {
  'use strict';

  function lunar(d) {
    try {
      var parts = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { month: 'numeric', day: 'numeric' }).formatToParts(d);
      var month = Number((parts.find(function (p) { return p.type === 'month'; }) || {}).value);
      var day = Number((parts.find(function (p) { return p.type === 'day'; }) || {}).value);
      return month && day ? { month: month, day: day } : null;
    } catch (e) { return null; }
  }

  function nthWeekday(d, month, weekday, n) {
    if (d.getMonth() !== month) return false;
    var first = new Date(d.getFullYear(), month, 1);
    var offset = (weekday - first.getDay() + 7) % 7;
    return d.getDate() === 1 + offset + (n - 1) * 7;
  }

  function current(d) {
    d = d || new Date();
    var m = d.getMonth() + 1, day = d.getDate();
    var l = lunar(d);
    var list = [
      { id: 'newyear', name: '元旦', greeting: '新年快乐', icon: '新', note: '新的一年，愿你继续向前。', fixed: [1, 1] },
      { id: 'valentine', name: '情人节', greeting: '情人节快乐', icon: '心', note: '愿你被温柔以待。', fixed: [2, 14] },
      { id: 'women', name: '妇女节', greeting: '节日快乐', icon: '她', note: '致敬每一位了不起的她。', fixed: [3, 8] },
      { id: 'spring', name: '春节', greeting: '春节快乐', icon: '春', note: '新春安康，万事顺意。', lunar: [1, 1] },
      { id: 'lantern', name: '元宵节', greeting: '元宵节快乐', icon: '灯', note: '月圆人圆，灯火可亲。', lunar: [1, 15] },
      { id: 'qingming', name: '清明节', greeting: '清明安康', icon: '清', note: '慎终追远，珍惜当下。', days: [[4, 4], [4, 5]] },
      { id: 'labor', name: '劳动节', greeting: '劳动节快乐', icon: '劳', note: '向每一位劳动者致敬。', fixed: [5, 1] },
      { id: 'mother', name: '母亲节', greeting: '母亲节快乐', icon: '爱', note: '记得对妈妈说一声谢谢。', custom: function () { return nthWeekday(d, 4, 0, 2); } },
      { id: 'children', name: '儿童节', greeting: '儿童节快乐', icon: '童', note: '愿你永远保有好奇心。', fixed: [6, 1] },
      { id: 'father', name: '父亲节', greeting: '父亲节快乐', icon: '父', note: '记得陪爸爸说说话。', custom: function () { return nthWeekday(d, 5, 0, 3); } },
      { id: 'dragonboat', name: '端午节', greeting: '端午安康', icon: '粽', note: '粽叶飘香，平安顺遂。', lunar: [5, 5] },
      { id: 'teachers', name: '教师节', greeting: '教师节快乐', icon: '师', note: '感谢每一位引路人。', fixed: [9, 10] },
      { id: 'midautumn', name: '中秋节', greeting: '中秋快乐', icon: '月', note: '但愿人长久，千里共婵娟。', lunar: [8, 15] },
      { id: 'national', name: '国庆节', greeting: '国庆节快乐', icon: '国', note: '愿山河锦绣，国泰民安。', fixed: [10, 1] },
      { id: 'double9', name: '重阳节', greeting: '重阳安康', icon: '菊', note: '敬老爱老，岁岁安康。', lunar: [9, 9] },
      { id: 'halloween', name: '万圣节', greeting: '万圣节快乐', icon: '南', note: '今晚适合一点点冒险。', fixed: [10, 31] },
      { id: 'thanksgiving', name: '感恩节', greeting: '感恩节快乐', icon: '恩', note: '谢谢一路同行的你。', custom: function () { return nthWeekday(d, 10, 4, 4); } },
      { id: 'memorial', name: '南京大屠杀死难者国家公祭日', greeting: '铭记历史 · 珍爱和平', icon: '念', note: '缅怀遇难同胞，珍爱和平。', fixed: [12, 13], memorial: true },
      { id: 'christmas', name: '圣诞节', greeting: '圣诞快乐', icon: '诞', note: '愿平安与温暖常在。', fixed: [12, 25] },
      { id: 'springeve', name: '除夕', greeting: '除夕快乐', icon: '夕', note: '辞旧迎新，阖家团圆。', custom: function () { var n = new Date(d.getTime() + 86400000); var x = lunar(n); return !!x && x.month === 1 && x.day === 1; } },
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
    for (var i = 0; i < list.length; i++) {
      var h = list[i];
      var hit = false;
      if (h.fixed) hit = m === h.fixed[0] && day === h.fixed[1];
      else if (h.days) hit = h.days.some(function (x) { return m === x[0] && day === x[1]; });
      else if (h.lunar && l) hit = l.month === h.lunar[0] && l.day === h.lunar[1];
      else if (h.custom) hit = h.custom();
      if (hit) {
        h.dateLabel = d.getFullYear() + '-' + String(m).padStart(2, '0') + '-' + String(day).padStart(2, '0');
        return h;
      }
    }
    return null;
  }

  var h = current();
  if (!h) return;
  document.documentElement.dataset.holiday = h.id;
  document.documentElement.classList.add('holiday-' + h.id);
  if (h.memorial) return; // the existing memorial banner/section owns this day.

  function mount() {
    var wrap = document.querySelector('.wrap');
    if (!wrap || document.querySelector('.holiday-banner')) return;
    var banner = document.createElement('div');
    banner.className = 'holiday-banner holiday-' + h.id;
    banner.setAttribute('role', 'status');
    banner.innerHTML = '<div class="holiday-banner-inner">' +
      '<span class="holiday-icon" aria-hidden="true">' + h.icon + '</span>' +
      '<div><strong>' + h.greeting + '</strong><span class="holiday-date">' + h.dateLabel + ' · ' + h.name + '</span></div>' +
      '<span class="holiday-note">' + h.note + '</span></div>';
    wrap.insertBefore(banner, wrap.firstChild);
    if (h.id === 'newyear') {
      var hero = document.querySelector('.hero');
      if (hero && !document.querySelector('.holiday-feature-newyear')) {
        var card = document.createElement('section');
        card.className = 'holiday-feature holiday-feature-newyear';
        card.innerHTML = '<div class="holiday-feature-copy"><span class="holiday-feature-kicker">HAPPY NEW YEAR · ' + h.dateLabel.slice(0, 4) + '</span><h2>新年快乐</h2><p>愿新的一年，所有期待都有回应，所有出发都有回程。</p></div>' +
          '<div class="holiday-feature-date"><b>01</b><span>01</span><small>元旦 · 新年第一天</small></div>';
        hero.insertAdjacentElement('afterend', card);
      }
    } else if (h.id !== 'memorial') {
      var hero2 = document.querySelector('.hero');
      if (hero2 && !document.querySelector('.holiday-feature')) {
        var card2 = document.createElement('section');
        card2.className = 'holiday-feature holiday-feature-' + h.id;
        card2.innerHTML = '<div class="holiday-feature-copy"><span class="holiday-feature-kicker">' + h.dateLabel + ' · ' + h.name + '</span><h2>' + h.greeting + '</h2><p>' + h.note + '</p></div>' +
          '<div class="holiday-feature-date"><b>' + h.icon + '</b><small>EMCL 节日问候</small></div>';
        hero2.insertAdjacentElement('afterend', card2);
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
