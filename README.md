# 慢慢投资 v2 · 设计规范与章节简报

全新设计的中文投资互动教程。静态站点：纯 HTML + CSS + JS，**零外部依赖**（无 CDN、无字体、无图片文件，全部图用内嵌 SVG）。

## 文件结构
```
invest-academy-v2/
  index.html      首页（课程地图 + 数据看板）
  ch01.html ... ch12.html   每章一页
  practice.html   互动练习场
  styles.css      设计系统（勿改）
  app.js          交互引擎（勿改）
```

## 全局约定
- 语言：简体中文，面向零基础读者，语气亲切但严谨。
- 全站不荐股、不承诺收益；所有数字均为教学示例，页面须带免责声明。
- 每页 `<body>` 带 `data-accent`（该章强调色）与 `data-chapter="N"`。
- 强调色分配：1 blue · 2 cyan · 3 coral · 4 violet · 5 blue · 6 mint · 7 amber · 8 cyan · 9 coral · 10 violet · 11 amber · 12 mint
- 页面自定义逻辑写在页尾 `<script>` 中，可使用 `window.CHARTS` / `window.APP.onVar` / `window.VARS`。
- 图表配色用 `var(--blue) var(--mint) var(--amber) var(--coral) var(--violet) var(--cyan)` 或具体色值；SVG 内文字填充建议 `var(--ink-soft)` / `var(--muted)`。

## 页面模板（必须一致）
```html
<!doctype html><html lang="zh-CN" data-theme="dark"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>第 N 章｜标题 · 慢慢投资 v2</title><link rel="stylesheet" href="styles.css"></head>
<body data-accent="blue" data-chapter="1">
<header class="topbar"><div class="wrap topinner">
  <a class="brand" href="index.html"><span class="brandmark">慢</span><span>慢慢投资<small>INVEST ACADEMY · V2</small></span></a>
  <nav class="mainnav"><a href="index.html">课程地图</a><a href="practice.html">练习场</a></nav>
  <div class="topbar-right">
    <nav class="rail">
      <a data-n="1" href="ch01.html">01</a><a data-n="2" href="ch02.html">02</a>…<a data-n="12" href="ch12.html">12</a>
    </nav>
    <button class="theme-toggle" data-theme-toggle aria-label="切换主题">🌙</button>
    <div class="ring" title="学习进度"><svg viewBox="0 0 44 44">
      <circle class="track" cx="22" cy="22" r="20"/><circle class="fill" data-ring cx="22" cy="22" r="20"/></svg>
      <b data-ring-text>0%</b></div>
  </div>
</div></header>
… hero + pagebody …
<footer class="footer wrap frow">…</footer>
<div class="wrap disclaimer"><b>重要说明｜仅为一般金融教育</b>本站不构成投资、税务或法律建议，不推荐任何证券、基金或买卖时点，不承诺收益。示例数字均为教学假设，请以所在地正式文件与合资格专业人士意见为准。</div>
</main>
<script src="app.js"></script>
<script>/* 页面自定义 */</script>
</body></html>
```
rail 的 12 个点每章都要完整列出；当前章 app.js 会自动加 `.here`，已完成章自动加 `.done`。

## 章节页骨架
1. `section.chapter-hero`：`.breadcrumbs`（首页 / 第N章）→ `.eyebrow`（CHAPTER 0N · 主题）→ `h1`（含 `span.gradtext` 点睛）→ `p.lead` 一句话导语 → `.goal-box`（本章你将学会：3-4 条 `<li>`）。装饰：`.cnum-big` 大章号，`.blob b1/b2` 两个光斑。
2. `div.wrap.pagebody` → `article.article` 内多个 `section.chapter-section#sec-1..n`（每节含 `h2`），aside `aside.toc` 内：
   - `.toc-panel` 目录：`.toc-nav a`（`<i>0N</i>标题`）
   - `.toc-panel` 进度：`.pbar>i[data-progressbar]` + `.ptext`（已完成 `<b data-progress></b>` 章）
   - `.toc-panel` 上一课/下一课链接。
3. 章末：`section.chapter-end`（`data-complete="N"` 按钮 + `data-next` 指向下一页），`div.pn-nav` 上/下章卡片。

## 内容写作要求（每章）
- **篇幅**：正文 4-6 个 `chapter-section`，约 2000-3000 字。讲透概念，不是罗列名词。
- **易懂手法**：每个抽象概念配①生活类比（`.block.analogy`）②具体数字演算（`.block.example`）③常见误区纠正（`.block.misconception`）④可选进阶（`.block.deep`）。block 内开头 `<span class="block-tag">类比 / 算给你看 / 常见误区 / 进阶一步</span>`。
- **图解**：每章 ≥3 个 `.figure`（内嵌 SVG，用 `drawline`/`fadein-el`/`bob`/`growbar`/`slowspin`/`dashflow`/`flame`/`snowball` 等动画类 + `<figcaption>`）。
- **互动**：每章 ≥2 个 `.widget`（滑块计算器/情景模拟等）+ ≥1 个 tabs 或翻卡 + 2 个 `.quiz`（各 3-4 个选项，含 `data-correct` 与 `data-explain`）。
- **收尾**：`.summary-grid`（3-4 张本章要点卡）+ `.chapter-end`。

## 组件速查
**滑块 + 公式**（变量名页内唯一，`data-fx` 里写 `{var}`，Math 函数写全名）：
```html
<div class="widget"><div class="widget-head"><span class="w-ico">🧮</span>
  <div><h4>组件标题</h4><p>一句话说明</p></div></div>
  <p class="hint">拖动滑块…（教学示例，不构成建议）</p>
  <div class="slider-row"><div class="slider-label"><span>每月投入</span><output data-bind="m" data-fmt="money">¥1,000</output></div>
  <input type="range" data-var="m" min="100" max="10000" step="100" value="1000" aria-label="每月投入"></div>
  <div class="result-panel"><div class="kv"><span class="rlabel">假设期末金额</span><span class="big" data-fx="…" data-fmt="money">—</span></div></div>
</div>
```
data-fmt 可选：money/num/num1/pct0/pct1/yrs/mul/x。
自定义联动绘图：`window.APP.onVar((name,val)=>{ … CHARTS.line('svgId', {…}) })`。

**测验**：
```html
<div class="quiz" data-quiz="ch1-q1"><span class="q-tag">随堂测验 1</span>
<h4>问题？</h4><div class="qopts">
<button class="qopt" data-correct="false" data-explain="解析…"><span class="letter">A</span><span>选项文字</span></button>
<button class="qopt" data-correct="true"  data-explain="解析…"><span class="letter">B</span><span>选项文字</span></button>
</div><div class="qfeedback"></div></div>
```
**情景**：`[data-scenario-group]` 容器内按钮 class `.sc-opt` + `data-feedback="反馈HTML"`，结果容器 `<div class="sc-result" data-scenario-result></div>`。
**标签页**：`.tabs` > `.tabbtns`（`button data-tab="t1"`）+ `.tabpanel data-panel="t1"`（首个 active 由 JS 自动触发）。
**翻卡**：`<div class="flip" data-flip><div class="flip-inner"><div class="flip-face flip-front">…</div><div class="flip-face flip-back">…</div></div></div>`。
**图表**：`CHARTS.line('svgId',{w,h,series:[{pts:[[x,y]…],color,area:true}],xTicks:[{x,label}],yTicks:[{y,label}],notes:[{x,y,label,color}]})`；`CHARTS.bars('svgId',{items:[{label,value,color,sub}]})`。

## 12 章内容简报（每章按此展开，可增删）
1. **ch01 财务地基**：为什么投资前先理财务；三笔钱分桶（应急/中短期/长期）水桶 SVG；预算 50/30/20 类比；债务成本 vs 投资回报比较（利息雪球 SVG）；应急资金计算器（月支出 × 月数滑块）；目标分拣情景。
2. **ch02 回报怎么算**：金额 vs 百分比；单利 vs 复利对比曲线动画；年化收益（几何平均）解释；名义 vs 实际回报（通胀公式 (1+n)/(1+i)−1）；费用侵蚀蛋糕 SVG；收益率/年化计算器 + 通胀滑块。
3. **ch03 理解风险**：五种风险词汇（波动/回撤/信用/流动性/通胀汇率）tabs 图鉴；回撤恢复不对称（100→50 需 +100%）动画图；风险能力/意愿/需求三环 SVG；压力测试滑块（¥100,000 跌 X%）；随机波动路径重放按钮。
4. **ch04 资产类别**：六类资产（股票/债券/现金/基金ETF/REIT/黄金商品）tabs 详解（回报来源/风险/流动性/适合谁）；风险-收益散点 SVG（可点击高亮→用 JS 或静态高亮均可）；名称拆解互动（“稳健理财”≠保本）；资产特征对比表。
5. **ch05 资产配置**：为什么配置比选股重要；鸡蛋与篮子的正确理解；相关性（两人共舞 SVG：同步/反步）；三资产配置沙盒（滑块联动 segbar + 组合波动示意）；再平衡演示（漂移→再平衡动画柱状图）；集中度自检。
6. **ch06 复利与定投**：复利雪球 SVG（snowball 动画）；复利计算器（月投/年化/年数 + CHARTS.line 动态曲线，投入 vs 增长两条线）；72 法则翻卡；定投 vs 一把梭情景对比；时间是朋友的计数器。
7. **ch07 股票分析**：股东=分蛋糕 SVG；商业模式三问；三张报表 tabs（利润表/资产负债表/现金流量表，各配迷你示例表）；收入 vs 应收背离 bars 动画；财务体检线索情景；股价=盈利×情绪 直觉图。
8. **ch08 债券与利率**：借条类比；票息/面值/价格/到期收益率四概念卡（翻卡）；利率跷跷板 SVG（滑块利率→债券价格反向联动）；久期直觉（支点位置）；信用评级阶梯图；违约与价格波动情景。
9. **ch09 基金与 ETF**：集合资金=拼车类比；主动 vs 指数 tabs；费用小偷动画（费率滑块→30年被吃掉的钱）；折溢价 vs 净值温度计；跟踪差异解释；产品文件阅读清单 checklist。
10. **ch10 估值入门**：价格 vs 价值（天平 SVG）；PE 直观解释（滑块：盈利固定，价格变→PE 变）；PE 高的两种解读；DCF 打折直觉（未来钱要打折：折现率滑块→现值）；“好公司≠好股票”情景；安全边际概念。
11. **ch11 投资心理**：六大偏差翻卡图鉴（损失厌恶/锚定/从众/确认偏误/过度自信/近因偏差）；“涨了20%你会怎么做”情景实验室；行为护栏清单（checklist 可勾选保存）；决策温度计互动；好决策≠好结果。
12. **ch12 执行与复盘**：市价单 vs 限价单（跳空演示 SVG/情景）；成本全景表（显性 vs 隐性）；防诈红旗情景题；个人投资政策（IPS）要点 steps；复盘节奏；写给自己的一页模板。

## 首页 & 练习场（由主代理完成，子代理不要创建）
