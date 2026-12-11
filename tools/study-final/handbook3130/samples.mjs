// The same vector artwork is used on the page, in each download and on the A4 sheet.
const ink = '#182936', accent = '#08665f', muted = '#455967';
const sans = 'Arial, PingFang SC, Microsoft YaHei, Noto Sans CJK SC, sans-serif';
const math = 'Times New Roman, serif';

function text(x, y, value, size = 21, color = ink, anchor = 'start', weight = 400, font = sans) {
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}" font-weight="${weight}" font-family="${font}">${value}</text>`;
}
const label = (x, y, value) => text(x, y, value, 23, ink, 'middle', 400, math);
const note = (x, y, value) => text(x, y, value, 17, muted, 'middle');
const edge = d => `<path d="${d}" stroke="${ink}" stroke-width="2.3" fill="none" marker-end="url(#tip)"/>`;
const start = (x,y) => edge(`M${x-55} ${y}h28`);
const loop = (x,y) => edge(`M${x-16} ${y-20}c-51 -65 84 -66 33 -1`);
function state(x,y,name,final=false) {
  const circle = r => `<circle cx="${x}" cy="${y}" r="${r}" fill="${final?'#e4f4f0':'white'}" stroke="${final?accent:ink}" stroke-width="2.3"/>`;
  return circle(25) + (final?circle(20):'') + text(x,y+8,name,24,final?accent:ink,'middle',600,math);
}
function svg(title, desc, content, height, sheet=false) {
  const width = sheet ? 1120 : 500;
  const size = sheet ? 'width="210mm" height="297mm"' : `width="${width}" height="${height}"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" ${size} viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
<title id="title">${title}</title><desc id="desc">${desc}</desc>
<defs><marker id="tip" markerWidth="11" markerHeight="10" refX="10" refY="5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L11 5 0 10Z" fill="${ink}"/></marker></defs>
<rect width="100%" height="100%" fill="white"/>
${content}
</svg>\n`;
}

const balance = [
  label(91,27,'a, z, 0z'), label(211,27,'b, z, 1z'),
  label(91,55,'a, 0, 00'), label(211,55,'b, 1, 11'),
  label(91,83,'a, 1, λ'), label(211,83,'b, 0, λ'),
  start(151,166), loop(151,166), edge('M176 166H377'), label(277,154,'λ, z, z'),
  state(151,166,'q₁'), state(404,166,'q₂',true),
  note(151,221,'同类压栈，异类抵消'), note(404,221,'读完且露底')
].join('\n');

const palindrome = [
  label(81,47,'a, T, aT'), label(81,75,'b, T, bT'),
  label(259,47,'a, a, λ'), label(259,75,'b, b, λ'),
  note(408,61,'T ∈ {a, b, z}'),
  start(81,158), loop(81,158), loop(259,158),
  edge('M106 158H232'), label(169,144,'λ, T, T'),
  edge('M284 158H411'), label(347,144,'λ, z, z'),
  state(81,158,'q₀'), state(259,158,'q₁'), state(438,158,'q₂',true),
  note(81,214,'压入前半串'), note(259,214,'逆序匹配'), note(438,214,'接受')
].join('\n');

const pairing = [
  label(245,24,'a/a, R'), label(245,51,'y/y, R'),
  label(428,24,'a/a, L'), label(428,51,'y/y, L'),
  start(66,134), loop(245,134), loop(428,134),
  edge('M91 134H218'), label(154,120,'a/x, R'),
  edge('M270 134H401'), label(335,120,'b/y, L'),
  edge('M414 155C342 237 155 237 81 156'), label(246,199,'x/x, R'),
  edge('M66 159V266'), label(110,242,'y/y, R'),
  edge('M91 293H401'), label(246,280,'◇/◇, L'),
  edge('M49 312C-7 369 140 370 83 313'), label(148,351,'y/y, R'),
  state(66,134,'q₀'), state(245,134,'q₁'), state(428,134,'q₂'),
  state(66,293,'q₃'), state(428,293,'q₄',true),
  note(66,80,'标 a'), note(246,244,'回到最近的 x'), note(245,324,'验尾只许 y'), note(428,346,'接受')
].join('\n');

const subtract = [
  label(66,25,'1/1, R'), start(66,108), loop(66,108),
  edge('M91 108H191'), label(140,94,'0/◇, L'),
  edge('M243 108H368'), label(305,94,'1/◇, L'),
  edge('M218 133V230'), label(164,188,'◇/◇, R'),
  edge('M376 125L239 239'), label(281,151,'◇/◇, R'),
  edge('M395 133V230'), label(443,193,'1/0, L'),
  edge('M243 257H368'), label(305,242,'◇/0, L'),
  edge('M415 241C491 187 491 326 416 274'), label(449,317,'1/1, L'),
  edge('M378 276C310 367 143 367 83 277'), label(230,332,'◇/◇, R'),
  state(66,108,'S'), state(218,108,'A'), state(395,108,'B'),
  state(218,257,'Z'), state(395,257,'H'), state(66,257,'f',true),
  note(218,56,'减一'), note(395,56,'再减一'), note(218,307,'补零'), note(66,209,'归位停机')
].join('\n');

const examples = [
  ['pda-balance.svg', '任意顺序的等量 a、b', 'q₁ 用 0 和 1 记录未配对字母，露底后可空步到 q₂。', balance, 238],
  ['pda-palindrome.svg', '偶回文', 'q₀ 压栈，空步猜中点，q₁ 逐字匹配后露底到 q₂。', palindrome, 238],
  ['tm-pairing.svg', '非空的等量两段', '从 q₀ 开始，逐对标记 a、b 为 x、y，最后由 q₃ 验尾。', pairing, 370],
  ['tm-subtract-two.svg', '一元截断减二', '从 S 扫描，A 和 B 至多减二，Z 处理不足二的输入，H 返回首格。', subtract, 370]
];

const rule = (y, heavy=false) => `<path d="M44 ${y}H1076" stroke="${heavy?ink:'#a9bec3'}" stroke-width="${heavy?2.5:1.4}"/>`;
const title = (x,y,value) => text(x,y,value,24,ink,'start',700);
const heading = (y,value) => text(44,y,value,24,accent,'start',700);
const line = (x,y,value) => text(x,y,value,20);
const diagram = (x,y,content) => `<g transform="translate(${x} ${y})">${content}</g>`;
const power = (exp, next = "") => `<tspan dy="-9" font-size="16">${exp}</tspan><tspan dy="9">${next}</tspan>`;

function sheet() {
  return [
    text(44,52,'CSCI3130     /     L07 · L08 · L09',18,accent,'start',700),
    text(1076,52,'2026T1     /     FINAL',18,muted,'end',600),
    text(44,103,'状态图与泵引理',39,ink,'start',700),
    text(1076,99,'无来源箭头指向初态　·　双圈表示终态　·　未画的转移无定义',19,muted,'end'),
    rule(125,true),
    heading(166,'PDA　读入，旧栈顶，替换串'),
    text(1076,166,'栈顶在左，z 为栈底，λ 为空串。读完输入且到达终态才接受。',19,muted,'end'),
    title(44,214,'01　任意顺序，a 与 b 等量'), title(576,214,'02　偶回文  wwᴿ'),
    diagram(44,227,balance), diagram(576,227,palindrome),
    line(44,492,'abba　 z → 0z → z → 1z → z'),
    line(44,524,'0 记多出的 a，1 记多出的 b。中途露底可继续读。'),
    line(576,492,'abba　 z → az → baz → baz → az → z'),
    line(576,524,'空步猜中点。若有分隔符 c，改用 c, T, T 换阶段。'),
    rule(549),
    heading(589,'TM　读入 / 写回，方向'),
    text(1076,589,'◇ 为空白，L 左移，R 右移。非终态无边可走就停机拒绝。',19,muted,'end'),
    title(44,637,'03　往返配对  aⁿbⁿ，n ≥ 1'), title(576,637,'04　截断减二  max(x − 2, 0)　编码 1ˣ0'),
    diagram(44,651,pairing), diagram(576,651,subtract),
    line(44,1049,'aabb → xayb → xxyy　每轮标记一对。'),
    line(44,1081,'q₀ 见 y 后还要验尾。xxyyb 在 q₃ 遇 b 被拒绝。'),
    line(576,1049,'1110 → 111 → 11 → 10　先擦尾标，再减二。'),
    line(576,1081,'输入 0 或 10 走 Z 补 0。H 见左空白，右移停机。'),
    rule(1109,true),
    heading(1153,'CFL 泵引理　证明平方上界语言不是上下文无关语言'),
    text(1076,1152,'L08　Quiz (b)',19,muted,'end'),
    text(44,1200,`L = { a${power('n', 'b')}${power('j', ' : n ≤ j² }')}　　w = a${power('m²', 'b')}${power('m')}`,28,ink,'start',400,math),
    line(44,1246,'反设 L 为 CFL。设泵长为 p，取 m = max(p, 2)。上面的 w 恰好达到上界，且长度 m² + m ≥ p。'),
    line(44,1285,'任取分解 w = uvxyz，|vxy| ≤ p，|vy| ≥ 1。记 vy 中 a、b 的个数为 r、s，则 1 ≤ r + s ≤ p ≤ m。'),
    line(44,1324,'要使所有 i ≥ 0 都满足 uvⁱxyⁱz ∈ L，须比较两种字母的数量 m² + (i − 1)r 和 m + (i − 1)s。'),
    text(44,1377,'s = 0',24,accent,'start',700),
    line(173,1377,'取 i = 2。此时 r ≥ 1，复制后 m² + r > m²，a 的数量超过上限。'),
    text(44,1423,'s ≥ 1',24,accent,'start',700),
    line(173,1423,'取 i = 0。删去 v 和 y 后，(m − s)² ≤ (m − 1)² &lt; m² − m ≤ m² − r。'),
    line(173,1462,'严格不等号成立，因为 m² − m − (m − 1)² = m − 1 > 0。'),
    text(44,1510,'每种合法分解都有一个 i 使泵后串出界，与泵引理矛盾。故 L 不是 CFL。',22,ink,'start',700),
    rule(1533),
    text(44,1565,'L07 例 7.4、7.5　·　L09 往返配对　·　2025T1 Final Q6(a) 补充构造　·　L08 p.132',16,muted),
    text(1076,1565,'vincejiang.com',16,muted,'end')
  ].join('\n');
}

export function handbookSamples() {
  const files = new Map(examples.map(([name,...args]) => [name,svg(...args)]));
  files.set('csci3130-cheatsheet.svg',svg('CSCI3130 状态图与泵引理','两种 PDA、两种 TM 的完整转移图与平方上界的泵引理证明。',sheet(),1584,true));
  return files;
}
