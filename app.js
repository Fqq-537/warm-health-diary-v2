const $ = (id) => document.getElementById(id)
const iso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
const shift = (day, offset) => { const d = new Date(`${day}T12:00:00`); d.setDate(d.getDate()+offset); return iso(d) }
const today = iso()
const dateLabel = (day) => day.slice(5).replace('-', '/')
const esc = (s) => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const pages = {home:['今日','日常概览','M3 10l9-7 9 7v10H3z M9 20v-6h6v6'],weight:['体重','体重趋势','M4 5h16v15H4z M8 10a4 4 0 0 1 8 0 M12 9l2-2'],food:['饮食','饮食记录','M5 3v5a3 3 0 0 0 6 0V3 M8 3v18 M17 3v18 M17 3q5 3 4 9h-4'],move:['运动','运动打卡','M6 6v12m12-12v12M3 9v6m18-6v6M6 12h12'],cycle:['经期','经期日历','M4 5h16v15H4z M8 3v4m8-4v4M4 10h16 M10 15h4'],settings:['设置','数据与外观','M4 7h16 M4 17h16 M8 4v6 M16 14v6']}
const icon = (p) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${pages[p][2]}"/></svg>`
const key = 'nuannuan-diary-v2'
let data = []
let theme = 'light'
try { const saved = JSON.parse(localStorage.getItem(key) || '{}'); if (Array.isArray(saved.data)) data = saved.data; if (saved.theme === 'dark') theme = 'dark' } catch {}
const sample = new URLSearchParams(location.search).get('demo') === '1'
function example() {
 const entry = (type,n,fields) => ({type,date:shift(today,-n),id:`${type}-${n}-${fields.name || fields.meal || ''}`,...fields})
 return [65.8,65.5,65.6,65.1,65.3,64.9,65.0].map((value,i)=>entry('weight',(6-i)*2,{value})).concat([
 entry('food',0,{meal:'早餐',name:'燕麦与蓝莓',value:350}),entry('food',0,{meal:'午餐',name:'鸡肉蔬菜饭',value:560}),entry('food',0,{meal:'加餐',name:'原味酸奶',value:160}),entry('move',0,{name:'午后散步',value:30}),entry('move',1,{name:'瑜伽',value:20}),entry('move',3,{name:'慢跑',value:35}),entry('cycle',5,{end:shift(today,-2)})])
}
if (sample) data = example()
let range = 14
let month = today.slice(0,7)
let timer
const rows = (type) => data.filter(r=>r.type===type).sort((a,b)=>b.date.localeCompare(a.date))
const notify = (text) => { $('toast').textContent=text; clearTimeout(timer); timer=setTimeout(()=>$('toast').textContent='',2800) }
function save() { if (sample) return; try { localStorage.setItem(key,JSON.stringify({data,theme})) } catch { notify('无法写入浏览器存储，本次更改仅暂时有效。') } }
function chart(records) {
 if (!records.length) return '<p class="sub">没有记录。新增一条体重记录后，趋势会出现在这里。</p>'
 const trend = records.slice().reverse(), values = trend.map(r=>r.value), lo = Math.min(...values)-.3, hi = Math.max(...values)+.3
 const points = trend.map((r,i)=>[trend.length===1?216:38+i*350/(trend.length-1),126-(r.value-lo)/(hi-lo)*100])
 return `<svg class="chart" viewBox="0 0 416 158" role="img" aria-label="${trend.length} 条体重记录，最近 ${trend.at(-1).value} 千克">${[26,76,126].map((y,i)=>`<line x1="38" y1="${y}" x2="396" y2="${y}"/><text x="0" y="${y+4}">${(hi-i*(hi-lo)/2).toFixed(1)}</text>`).join('')}<polyline points="${points.map(p=>p.join(',')).join(' ')}"/>${points.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4"/>`).join('')}<text x="38" y="151">${dateLabel(trend[0].date)}</text>${trend.length>1?`<text x="394" y="151" text-anchor="end">${dateLabel(trend.at(-1).date)}</text>`:''}</svg>`
}
const kcal = (list) => list.reduce((n,r)=>n+r.value,0)
const panel = (title,inner) => `<section class="panel"><h2>${title}</h2>${inner}</section>`
function home() {
 const food=rows('food').filter(r=>r.date===today), workout=rows('move').filter(r=>r.date===today), weight=rows('weight')[0], cycle=rows('cycle').find(r=>r.date<=today&&today<=r.end)
 const count = [weight?.date===today,food.length,workout.length,cycle].filter(Boolean).length
 const logDates = new Set(data.map(r=>r.date)); let streak=0; for(let d=logDates.has(today)?today:shift(today,-1);logDates.has(d);d=shift(d,-1))streak++
 const hour=new Date().getHours(); const hello=hour<6?'夜深了':hour<11?'早上好':hour<14?'中午好':hour<18?'下午好':'晚上好'
 const stats = [['weight','最近体重',weight?.value ?? '—','kg',weight?dateLabel(weight.date)+' 记录':'等待第一条记录'],['food','今日饮食',kcal(food),'kcal',`${food.length} 条饮食记录`],['move','今日活动',kcal(workout),'分钟',`${workout.length} 次运动打卡`],['cycle','经期状态',cycle?'进行中':'未标记','',cycle?'根据已填写日期':'只展示实际日期']]
 return `<section class="hero"><span class="eyebrow">${hello} · 给自己留一点时间</span><h2>照顾好<br>每一个今天。</h2><p>记下饮食、活动和身体变化，不必每项都记。</p><div class="quick">${stats.map(([p,label])=>`<a href="#${p}">记${pages[p][0]}</a>`).join('')}</div><svg viewBox="0 0 580 300" aria-hidden="true"><circle cx="352" cy="109" r="84" fill="#ffd782"/><path d="M0 300Q118 180 254 173T580 126V300Z" fill="#76a991"/><path d="M107 300Q266 126 413 187T580 143V300Z" fill="#477e68"/><path d="M243 300q84-30 79-51t59-42q23-8 21-17 16 5-3 17-65 22-56 41 18 23-27 52Z" fill="#f4ba76"/><path d="M80 300v-66m0 37q-23-38-47-29 9 30 47 29m0 9q32-40 54-37-11 32-54 37" fill="none" stroke="#e2e8c9" stroke-width="3" stroke-linecap="round"/></svg></section><div class="labelrow"><h2>今日摘要</h2><small>只统计已记录的数据</small></div><div class="tiles">${stats.map(([p,label,value,unit,note])=>`<a class="tile" href="#${p}">${icon(p)}<small>${label}</small><strong>${value} <small>${unit}</small></strong><small>${note}</small></a>`).join('')}</div><div class="split">${panel('最近体重走势',chart(rows('weight').slice(0,7)))}${panel('我的记录节奏',`<span class="count">${count}/4</span><p class="sub">今天已有记录的类别</p><progress class="meter" max="4" value="${count}" aria-label="今天已有记录的类别"></progress><p>连续记录 <strong>${streak} 天</strong> · 任意类别当日有新记录即计入</p>`)}</div>`
}
const meals = ['早餐','午餐','晚餐','加餐']
const colors = ['#cf805c','#659980','#a185ac','#dba847']
function breakdown(list) {
 const total=kcal(list), sums=meals.map(m=>kcal(list.filter(r=>r.meal===m)));let at=0
 const stops=sums.map((n,i)=>{const from=at; at+=total?n/total*360:0; return `${colors[i]} ${from}deg ${at}deg`})
 return `<div class="ringrow"><div class="donut" style="background:${total?`conic-gradient(${stops.join(',')})`:'var(--line)'}"><span>${total}<small>kcal</small></span></div><div class="legend">${meals.map((m,i)=>`<span><span><i style="background:${colors[i]}"></i>${m}</span><b>${sums[i]} kcal</b></span>`).join('')}</div></div><p class="sub">只统计今天已填写的热量。</p>`
}
function calendar() {
 const date=new Date(`${month}-01T12:00:00`), y=date.getFullYear(), m=date.getMonth(), count=new Date(y,m+1,0).getDate()
 return `<div class="pager"><button type="button" data-month="-1" aria-label="上一月">‹</button><strong>${y} 年 ${m+1} 月</strong><button type="button" data-month="1" aria-label="下一月" ${month>=today.slice(0,7)?'disabled':''}>›</button></div><ol class="cal">${[...'一二三四五六日'].map(d=>`<li aria-hidden="true">${d}</li>`).join('')}${'<li aria-hidden="true"></li>'.repeat((date.getDay()+6)%7)}${Array.from({length:count},(_,i)=>{const d=`${month}-${String(i+1).padStart(2,'0')}`, logged=rows('cycle').some(r=>r.date<=d&&d<=r.end);return `<li ${logged?'class="active-day"':''} ${d===today?'aria-current="date"':''} aria-label="${i+1} 日${logged?'，已记录':''}">${i+1}${logged?' ·':''}</li>`}).join('')}</ol><p class="sub">圆点表示已记录经期，不推测未来日期。</p>`
}
function details(type) {
 const list=rows(type)
 const dateField=`<label>${type==='cycle'?'开始日期':'记录日期'}<input name="date" type="date" value="${today}" max="${today}" required></label>`
 const number=(label,min,max,step,placeholder)=>`<label>${label}<input name="value" type="number" min="${min}" max="${max}" step="${step}" placeholder="${placeholder}" required></label>`
 const name=(label,placeholder)=>`<label>${label}<input name="name" maxlength="60" placeholder="${placeholder}" required></label>`
 const form={weight:number('体重（kg）',1,500,.1,'例如 65.0'),food:`<label>餐次<select name="meal">${meals.map(m=>`<option>${m}</option>`).join('')}</select></label>`+name('食物','例如 燕麦与蓝莓')+number('估算热量（kcal）',0,20000,1,'例如 350'),move:name('活动','例如 午后散步')+number('时长（分钟）',1,1440,1,'例如 30'),cycle:`<label>结束日期<input name="end" type="date" value="${today}" max="${today}" required></label>`}
 const section={weight:()=>panel('体重走势',`<div class="pager">${[14,30,0].map(r=>`<button type="button" data-range="${r}" aria-pressed="${range===r}">${r?`近 ${r} 天`:'全部'}</button>`).join('')}</div>${chart(list.filter(r=>!range||r.date>=shift(today,1-range)))}`),food:()=>panel('今日餐次热量',breakdown(list.filter(r=>r.date===today))),move:()=>panel('最近七天',`<div class="week">${Array.from({length:7},(_,i)=>{const d=shift(today,i-6), minutes=kcal(list.filter(r=>r.date===d));return `<span ${minutes?'class="active-day"':''}><strong>${dateLabel(d)}</strong><small>${minutes?minutes+' 分':'—'}</small></span>`}).join('')}</div><p class="sub">仅统计已打卡的活动分钟数。</p>`),cycle:()=>panel('按月浏览',calendar())}
 const label=(r)=>type==='weight'?`${r.value} kg`:type==='cycle'?`${r.date} 至 ${r.end}`:esc(r.name)
 const note=(r)=>type==='food'?`${r.date} · ${r.meal} · ${r.value} kcal`:type==='move'?`${r.date} · ${r.value} 分钟`:type==='weight'?r.date:'实际记录'
 return `<div class="split"><div class="stack">${section[type]()}${panel('最近记录',list.length?`<ul class="records">${list.map(r=>`<li><div><strong>${label(r)}</strong><small>${note(r)}</small></div><button class="remove" data-remove="${esc(r.id)}">删除</button></li>`).join('')}</ul>`:'<p class="sub">还没有记录。</p>')}</div>${panel('写一条记录',`<form class="entry" id="entry" data-type="${type}">${dateField}${form[type]}<button class="save" type="submit">保存记录</button></form>`)}</div>`
}
function settings() { return `<div class="split">${panel('外观',`<button class="button" data-action="theme" aria-pressed="${theme==='dark'}">${theme==='dark'?'切换浅色模式':'切换深色模式'}</button>`)}${panel('数据管理','<div class="stack"><p class="sub">数据只保存在这个浏览器。换设备或清除站点数据前，可先下载 JSON 留档。</p><button class="button" data-action="export">导出记录</button><button class="button" data-action="clear">清空所有记录</button><a href="?demo=1#home" class="button" style="display:grid;place-items:center">打开演示数据</a></div>')}</div>` }
function render() {
 const raw=location.hash.slice(1), page=Object.hasOwn(pages,raw)?raw:'home'
 document.documentElement.dataset.theme=theme
 $('theme').setAttribute('aria-pressed',String(theme==='dark')); $('theme').textContent=theme==='dark'?'切换浅色模式':'切换深色模式'
 $('nav').innerHTML=Object.entries(pages).map(([p,[label]])=>`<a href="#${p}" ${p===page?'aria-current="page"':''}>${icon(p)}${label}</a>`).join('')
 $('main').innerHTML=`<header class="top"><div><small>暖暖日记 / 健康手账</small><h1>${pages[page][1]}</h1></div>${sample?'<a class="button" style="display:grid;place-items:center" href="?view=personal#home">退出演示</a>':`<small>${today.replaceAll('-',' / ')}</small>`}</header><div class="content">${page==='home'?home():page==='settings'?settings():details(page)}</div><footer>${sample?'当前为虚构演示数据，不会改动你的个人记录。':'供个人记录使用，不提供医疗建议。'}</footer>`
}
function toggle() { theme=theme==='dark'?'light':'dark';save();render() }
$('theme').addEventListener('click',toggle)
$('main').addEventListener('click',(e)=>{
 const b=e.target.closest('button');if(!b)return
 if ('range' in b.dataset) { range=Number(b.dataset.range);render();document.querySelector(`[data-range="${range}"]`).focus() }
 if ('month' in b.dataset) { const d=new Date(`${month}-01T12:00:00`);d.setMonth(d.getMonth()+Number(b.dataset.month));month=iso(d).slice(0,7);render();document.querySelector('[data-month="-1"]').focus() }
 if (b.dataset.remove && confirm('删除这条记录？')) {data=data.filter(r=>r.id!==b.dataset.remove);save();render();notify('已删除')}
 if (b.dataset.action==='theme') {toggle();document.querySelector('[data-action="theme"]').focus()}
 if (b.dataset.action==='clear' && confirm('确定清空所有记录？此操作不可撤销。')) {data=[];save();render();notify('已清空')}
 if (b.dataset.action==='export') { const a=document.createElement('a'), url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.href=url;a.download=`warm-diary-${today}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000) }
})
$('main').addEventListener('submit',(e)=>{
 if(e.target.id!=='entry')return; e.preventDefault()
 const {date,end,meal,name,value}=Object.fromEntries(new FormData(e.target));const type=e.target.dataset.type
 if(!date||date>today|| (end&&(end<date||end>today))) return notify('请检查日期范围。')
 if(name!==undefined&&!name.trim())return notify('请填写名称。')
 if(type==='cycle'&&rows(type).some(r=>date<=r.end&&r.date<=end))return notify('这段日期已与现有记录重叠。')
 if(type==='weight')data=data.filter(r=>r.type!==type||r.date!==date)
 data.push({id:globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,type,date,end,meal,name:name?.trim(),value:value===undefined?undefined:Number(value)})
 save();render();notify('已保存记录')
})
window.addEventListener('hashchange',()=>{window.scrollTo(0,0);render()});render()
