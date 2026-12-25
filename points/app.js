const IDS=[
 {k:'exp',n:'探索者',c:'探',how:'玩过任意一款赛季游戏'},
 {k:'fol',n:'跟单者',c:'跟',how:'完成第一笔模拟跟单'},
 {k:'aut',n:'策略作者',c:'策',how:'在创作台发布一个策略'},
 {k:'com',n:'社区贡献者',c:'社',how:'写下理由或邀请好友'}];
const BADGES=[
 {k:'qday',n:'十二点以前',d:'玩完 Q-DAY',g:'Q',s:1},
 {k:'end3',n:'三种结局',d:'解锁 Q-DAY 3 个结局',g:'3',s:1},
 {k:'pq',n:'抗量子入门',d:'完成抗量子小测验',g:'量',s:1},
 {k:'s1',n:'赛季纪念',d:'完成全部已上线的赛季任务',g:'S1',s:1},
 {k:'x',n:'关注者',d:'关注 Mogo 官方 X',g:'X'},
 {k:'grp',n:'社群成员',d:'加入 Telegram 或 Discord',g:'群'},
 {k:'fol',n:'第一笔跟单',d:'完成第一笔模拟跟单',g:'跟'},
 {k:'aut',n:'策略发布者',d:'发布第一个策略',g:'策'},
 {k:'inv',n:'邀请达人',d:'邀请 3 位好友完成首次模拟跟单',g:'邀'}];
const TASKS=[
 {k:'qplay',s:1,ic:'Q',n:'通关 Q-DAY',r:'任意结局均可，解锁探索者身份',p:50,b:'qday',id:'exp'},
 {k:'qend',s:1,ic:'3',n:'解锁 3 个不同结局',r:'集齐后一次发放',p:50,b:'end3',need:3,req:'qplay'},
 {k:'qshare',s:1,ic:'享',n:'分享你的结局人格卡',r:'分享链接被人打开才算',p:30,req:'qplay'},
 {k:'qwhy',s:1,ic:'写',n:'写下你的关键选择和理由',r:'先写自己的，再看别人怎么选 · 审核后到账',p:20,id:'com',req:'qplay',review:1},
 {k:'quiz',s:1,ic:'量',n:'完成抗量子小测验（5 题）',r:'认识 Q-Day 和钱包安全',p:30,b:'pq'},
 {k:'login',ic:'登',n:'注册登录 Mogo',r:'一次',p:50},
 {k:'x',ic:'X',n:'关注 Mogo 官方 X',r:'一次 · 自愿',p:10,b:'x'},
 {k:'tg',ic:'群',n:'加入 Mogo Telegram / Discord',r:'一次 · 机器人核验',p:30,b:'grp'},
 {k:'read',ic:'看',n:'看完一个策略的回测和交易规则',r:'每天 1 次',p:10,daily:1},
 {k:'sim',ic:'跟',n:'完成第一笔模拟跟单',r:'一次 · 不用入金',p:30,b:'fol',id:'fol'},
 {k:'pub',review:1,ic:'策',n:'在创作台发布一个策略',r:'通过审核后到账',p:100,b:'aut',id:'aut'},
 {k:'inv',ic:'邀',n:'邀请好友',r:'好友完成首次模拟跟单才到账 · 每季最多 20 人',p:50,rep:20,id:'com',b:'inv',bat:3},
 {k:'post',ic:'文',n:'发一条原创推文或带观点的评论 @Mogo',r:'每周最多 2 条 · 按内容 30–100 分',p:30,review:1,rep:2}];
const init=()=>({done:{login:1,x:1},cnt:{},wait:{},badges:['x'],ids:[],main:null,
 led:[{t:'关注 Mogo 官方 X',p:10,at:'12/24 20:13'},{t:'注册登录 Mogo',p:50,at:'12/24 20:10'}],tab:'s'});
let S=init(),epoch=0;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now=()=>{const d=new Date(),z=n=>String(n).padStart(2,'0');return `${d.getMonth()+1}/${d.getDate()} ${z(d.getHours())}:${z(d.getMinutes())}`};
const total=()=>S.led.reduce((a,l)=>a+(l.wait?0:l.p),0);
const seasonPts=()=>S.led.reduce((a,l)=>a+(l.s&&!l.wait?l.p:0),0);
const sTasks=()=>TASKS.filter(t=>t.s&&!t.lock);
let toastT;
const toast=h=>{const e=$('toast');e.innerHTML=h;e.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('show'),2600)};
const isDone=t=>t.rep?(S.cnt[t.k]||0)>=t.rep:!!S.done[t.k];
function give(t,label){
 const msgs=[`<b>+${t.p}</b> ${esc(label||t.n)}`];
 S.led.unshift({task:t.k,t:label||t.n,p:t.p,at:now(),s:t.s});
 if(t.id&&!S.ids.includes(t.id)){S.ids.push(t.id);if(!S.main)S.main=t.id;msgs.push(`解锁身份「${IDS.find(i=>i.k===t.id).n}」`)}
 const bk=t.b&&(!t.bat||(S.cnt[t.k]||0)>=t.bat)?t.b:null;
 if(bk&&!S.badges.includes(bk)){S.badges.push(bk);S.fresh=bk;msgs.push(`点亮徽章「${BADGES.find(b=>b.k===bk).n}」`)}
 if(!S.badges.includes('s1')&&sTasks().every(isDone)){S.badges.push('s1');S.fresh='s1';msgs.push('点亮徽章「第 1 赛季纪念」')}
 toast(msgs.join(' · '));S.bump=1;
}
function act(k){
 const t=TASKS.find(x=>x.k===k);if(!t||t.lock||isDone(t)||S.wait[k])return;
 if(t.req&&!S.done[t.req]){toast('先玩完 Q-DAY 才能做这个任务');return}
 if(t.need){S.cnt[k]=(S.cnt[k]||1)+1;if(S.cnt[k]>=t.need){S.done[k]=1;give(t)}else toast(`已解锁 ${S.cnt[k]}/${t.need} 个结局`);render();return}
 if(t.review){S.wait[k]=1;S.led.unshift({t:t.n,p:t.p,at:now(),s:t.s,wait:1,k});toast('已提交，审核中，通过后到账');render();
   const stamp=epoch;setTimeout(()=>{if(stamp!==epoch)return;delete S.wait[k];const l=S.led.find(x=>x.k===k&&x.wait);if(l)S.led.splice(S.led.indexOf(l),1);
   if(t.rep)S.cnt[k]=(S.cnt[k]||0)+1;else S.done[k]=1;give(t,t.n+'（审核通过）');render()},2500);return}
 if(t.rep){S.cnt[k]=(S.cnt[k]||0)+1;give(t,t.k==='inv'?`邀请好友（第 ${S.cnt[k]} 位）`:t.n)}
 else{S.done[k]=1;if(k==='qplay')S.cnt.qend=1;give(t)}
 render();
}
const paths={
market:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
sim:'M8 8h13v13H8zM16 5V3H3v13h2',pub:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',agent:'M3 4h18v13H3zM12 17v4M8 21h8',
coin:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 16V8h4a2.5 2.5 0 0 1 0 5H9',
qplay:'M3 7h14v7a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 9h2a3 3 0 0 1 0 6h-2M7 2v2m5-2v2',
qend:'M12 21v-8l-8-8M4 10V5h5M12 13l8-8m-5 0h5v5',qshare:'M14 3h7v7M21 3 10 14M10 5H4v15h15v-6',
quiz:'M12 2 3 6v6q1 7 9 10 8-3 9-10V6zM8 12l3 3 5-6',x:'M3 3h5l13 18h-5zM21 3l-7.5 8M10 14l-7 7',
tg:'M2 10 22 3l-5 18-7-6 6-6-9 4z',read:'M3 3v17h18M7 15l4-6 4 3 5-7',
inv:'M16 10h6m-3-3v6M3 21v-3a6 5 0 0 1 12 0v3M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
s1:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',login:'M4 12l5 5L20 6',post:'M4 4h16v13h-9l-6 4v-4H4zM8 9h8m-8 4h5'}
function path(k){return '<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="'+paths[k]+'"/>'}
function icon(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+path(k)+'</svg>'}
const symbol=k=>'<div class="symbol">'+icon(k)+'</div>'
$('nav').innerHTML=['策略市场','我的跟单','创作台','我的 Agent','积分'].map((n,i)=>'<span class="'+(i===4?'sel':'')+'">'+icon(['market','sim','pub','agent','coin'][i])+n+'</span>').join('')
function sticker(i){return '<span aria-hidden="true" class="sticker" style="background-position:'+i%3*50+'% '+Math.floor(i/3)*50+'%"></span>'}
function medal(b,i){
 const got=S.badges.includes(b.k)
 return `<button class="pin ${got?'earned':'locked'}" data-b="${i}" aria-label="${b.n}，${got?'已获得':'未获得'}"><span class="artwork">${sticker(i)}${got?'<i>✓</i>':'<i><svg viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.8" fill="none"><rect x="4" y="8" width="12" height="9" rx="2"/><path d="M6.5 8V6a3.5 3.5 0 017 0v2"/></svg></i>'}</span>${b.n}</button>`
}
function album(){
 popup('我的徽章　'+S.badges.length+' / 9','<div class="album"><div class="albumhead">抗量子赛季</div><div class="medals">'+BADGES.slice(0,4).map(medal).join('')+'</div><div class="albumhead">常规任务</div><div class="medals">'+BADGES.slice(4).map((b,j)=>medal(b,j+4)).join('')+'</div></div>')
}
function detail(i){
 let b=BADGES[i],got=S.badges.includes(b.k),info=['开门之前，先拿好店里的钥匙。','三张票根，三个不同的上午。','这次，猫也读完了安全手册。','这一季的任务全都完成了。','小铃铛响了，有新消息。','两句话，交到一个新朋友。','第一次跟着策略走完一程。','把你的想法，画成一条路线。','信封里挤进了三位新朋友。']
 popup(b.n,'<div class="detail">'+sticker(i)+'<div class="state">'+(b.s?'第 1 赛季':'常规任务')+' · '+(got?'已获得':'尚未获得')+'</div><p>'+(got?info[i]:b.d)+'</p>'+(got?'<small>'+b.d+'</small>':'')+'</div><button class="plain" data-all>返回全部徽章</button>')
}

const modal=$('modal'),game='https://deration55.github.io/q-day/'
function popup(title,html){modal.innerHTML='<div class="pair"><h2>'+title+'</h2><button class="close" aria-label="关闭" onclick="modal.close()">×</button></div>'+html;modal.showModal();modal.scrollTop=0}
function row(t){
let k=t.k,done=isDone(t),wait=S.wait[k],before=t.req&&!S.done.qplay,txt=done?'✓ 已完成':wait?'审核中':before?'先通关':({qplay:'去玩',qend:'再玩一次',qshare:'去分享',qwhy:'写理由',quiz:'去答题'})[k]||'去完成'
return `<div class="row">${symbol(k==='qwhy'?'pub':k)}<div class="info"><strong>${t.n}${t.need?"　"+(S.cnt[k]||0)+"/3":""}</strong><small>${t.r}${t.need?'':t.rep?' · '+(S.cnt[k]||0)+'/'+t.rep:''}</small></div><b class="points">+${t.p}</b><button class="go ${!done&&k==='qplay'?'primary':''}" data-task="${k}" ${done||wait||before?'disabled':''}>${txt}</button></div>`}
const events=[
['Q-DAY','qplay','中午 12 点前，你能凑齐 $6,000 房租吗？','去玩','十二点以前'],
['抗量子问答','quiz','五道判断题，你能识破几个误区？','去答题','知识小测'],
['真假客服'],['安全迁移演练'],['危机复盘会']]
const live=events.filter(e=>e[1]),key7='mogo-S01-v3'
let current=0,canSave=true
const missions=i=>sTasks().filter(t=>i?t.k===events[i][1]:t.k.startsWith('q')&&t.k!=='quiz')
function save7(){S.noWallet13=true;try{localStorage.setItem(key7,JSON.stringify({...S,wait:{},led:S.led.filter(l=>!l.wait)}))}catch{canSave=false}}
try{let old=JSON.parse(localStorage.getItem(key7));if(old?.done&&old.led)S=old;if(S.tab!=='r')S.tab='s';for(const l of S.led){if(l.task==='wallet'){delete l.task;l.t='已结束的赛季活动（演示）'}if(l.task){l.p=prize(l.task);if(l.task==='sim')l.t='完成第一笔模拟跟单'}}if(!S.noWallet13){S.recent=(S.recent||[]).filter(i=>i!==1).map(i=>i===2?1:i);delete S.done.wallet;if(S.steps)delete S.steps.wallet;if(sTasks().every(isDone)&&!S.badges.includes('s1'))S.badges.push('s1');S.noWallet13=true}current=(S.recent||[]).find(i=>live[i]&&!S.done[events[i][1]])??0}catch{canSave=false}
function remember(i){S.recent=[i,...(S.recent||[]).filter(n=>n!==i)];save7()}
function choose(i){modal.close();current=i;S.tab='s';remember(i);render()}
function prize(k){return TASKS.find(t=>t.k===k).p}
function showEvents(){popup('抗量子赛季 · 全部活动',events.map(([n,k],i)=>{
let tasks=k?missions(i):[],count=tasks.filter(isDone).length
return `<button class="eventrow" data-event="${i}" ${!k?'disabled':''}><span>0${i+1}</span><div class="info">${n}<small>${!k?'即将上线':(S.done[k]?'已通关 · ':S.steps?.[k]?'进行中 · ':'')+'任务 '+count+' / '+tasks.length}</small></div>${k?'已得 '+S.led.filter(l=>l.s&&!l.wait&&tasks.some(t=>t.k===(l.task||l.k))).reduce((a,l)=>a+l.p,0)+' 分　›':''}</button>`}).join(''))}
function season(){
let [n,k,p,verb,sub]=events[current],done=S.done[k],step=S.steps?.[k]||0,next=live.map((_,i)=>(current+i+1)%live.length).find(i=>!S.done[events[i][1]])
return `<div class="hero hero${current?2:0}"><div class="art"></div><div class="copy"><div class="kicker"><b>S 01</b> 抗量子赛季 <span>剩 27 天</span></div><div class="headline">${n}<em>${sub}</em></div>
<p>${done?(current===0?'已通关 · 全能店长猫（示例）':'五题全部答对！'):p}</p>
<div class="action">${!done?'<button class="green" data-task="'+k+'">'+(step?'继续第 '+(step+1)+' 题':verb)+'　+'+prize(k)+' 分 →</button>':(current===0?'<button class="green" data-task="cat">查看人格卡</button>':'<strong>✓ 已到账 '+prize(k)+' 分</strong>')+(next!=null?'<button class="forward" data-event="'+next+'">下一个活动 →</button>':'<button class="forward" data-events>查看全部进度 →</button>')}</div></div></div>
<div class="switch"><div class="strip">${live.map(([name,key],i)=>`<button data-event="${i}" aria-pressed="${current===i}">${name} <span>${S.done[key]?'✓':S.steps?.[key]?'继续':'+'+prize(key)}</span></button>`).join('')}</div><button data-events>全部活动 (${events.length}) ⌄</button></div>`}
function question7(k){let i=S.steps?.[k]||0,bank=quiz,q=bank[i];remember(current);popup(events[current][0]+'　'+(i+1)+' / '+bank.length,'<p>'+q[0]+'</p>'+[0,1].map(j=>'<button class="plain" data-choice="'+j+'">'+q[j+1]+'</button>').join('')+'<p id="warn" role="status"></p>')}
function answer7(j){let k=events[current][1],bank=quiz;S.steps??={};let i=S.steps[k]||0;if(j!==bank[i][3]){$('warn').textContent='再想想，换个答案试试。';return}modal.close();if(i===bank.length-1){delete S.steps[k];act(k)}else{S.steps[k]=i+1;render();question7(k)}}
function align7(){let el=document.querySelector('.strip'),on=el.querySelector('[aria-pressed=true]');el.scrollLeft=on.offsetLeft-(el.clientWidth-on.offsetWidth)/2}
let touch7
document.addEventListener('touchstart',e=>{touch7=e.target.closest('.hero')&&e.touches.length===1?e.touches[0]:null},{passive:true})
document.addEventListener('touchend',e=>{if(!touch7)return;let x=e.changedTouches[0].clientX-touch7.clientX,y=e.changedTouches[0].clientY-touch7.clientY;touch7=null;if(Math.abs(x)>52&&Math.abs(x)>Math.abs(y)*1.5)choose((current+1)%live.length)},{passive:true})

﻿﻿const copyNames=['首次实盘跟单成交','时间加权跟单量','有效跟单时长']
function score13(rows){
 let minutes=0,weight=0,first=!!(S.legacy13?.copy?.[0]>0)
 for(const [cent,min] of rows){minutes+=min;weight+=cent*min;first ||= cent>0}
 return {minutes,weight,points:[first?50:0,Math.min(250,Math.floor(weight/24000000)*5),Math.min(50,Math.floor(minutes/2400)*0.5)]}
}
if(S.copy&&S.copyVersion!==3){
 const prior=l=>!l.task&&l.s&&/^(首次实盘|实盘跟单量|有效跟单时长|跟单量 ·)/.test(l.t)
 S.legacy13={copy:S.copy,entries:S.led.filter(prior)}
 S.led=S.led.filter(l=>!prior(l))
 const [n,h]=S.copy
 S.rows13=[]
 if(h>0)S.rows13.push([0,Math.round(h*100)])
 const p=score13(S.rows13).points
 p.forEach((v,i)=>{if(v)S.led.unshift({t:copyNames[i]+'（按新规则重算）',p:v,s:1,at:now()})})
 S.copyVersion=3
}
const amount13=w=>(w/240000).toLocaleString('zh-CN',{maximumFractionDigits:2})
const hours13=m=>(m/100)+' 小时'
function copyPanel(){
 const {minutes,weight,points}=score13(S.rows13||[])
 return `<section class="running"><div class="line"><strong>实盘跟单积分</strong><button class="plain" data-calc>试算积分 →</button></div><small>每季重新累计，最多 350 分 · 模拟跟单另计</small>
${copyNames.map((name,i)=>`<div class="meter"><div>${name}<small>${[points[0]?'已成交':'首次成交 +50',amount13(weight)+' USDT·天 · 每满 100 加 5 分',hours13(minutes)+' · 每满 24 小时加 0.5 分'][i]}</small></div><b>${points[i]} / ${[50,250,50][i]} 分</b></div>`).join('')}
${S.legacy13?'<small>旧试算只记录成交额，无法还原持仓。首单和时长已重算，加权跟单量从新时段开始。</small>':''}</section>`
}
function calc10(){
 const rows=S.rows13||[],prior=score13(rows)
 popup('跟单积分试算',`<small>仅演示，不发起交易。按时间顺序添加不重叠的时段，本金变化时另起一段。</small>
 <div id="segments"></div><button id="plus13" class="more">＋ 再加一段</button>
 <p id="preview" aria-live="polite"></p><small>加权跟单量 = 各段实际占用本金 × 小时 ÷ 24 后求和。每满 100 USDT·天加 5 分，最多 250 分。不乘杠杆，不重复计算同一笔本金。暂停不计，多策略同时运行只计一份时长。</small>
 <button id="apply10" class="green">模拟入账</button>`)
 let pending=[]
 const update=()=>{
 let valid=true;pending=[]
 for(const row of $('segments').children){
 const [a,b]=row.querySelectorAll('input'),n=a.valueAsNumber,h=b.valueAsNumber
 if(!a.checkValidity()||!b.checkValidity()||n<=0||h<=0||!Number.isFinite(n+h)){valid=false;break}
 pending.push([Math.round(n*100),Math.round(h*100)])
 }
 const result=score13([...rows,...pending]),delta=result.points.map((p,i)=>p-prior.points[i]),sum=delta.reduce((a,b)=>a+b,0)
 $('preview').textContent=valid?'本季累计 '+amount13(result.weight)+' USDT·天，'+hours13(result.minutes)+'。本次新增 '+sum+' 分（首单 '+delta[0]+'，跟单量 '+delta[1]+'，时长 '+delta[2]+'）。':'请输入实际本金和时长，均须大于 0，最多两位小数。'
 $('apply10').disabled=!valid
 $('apply10').textContent=sum?'模拟入账　+'+sum+' 分':'保存本段进度'
 $('apply10').onclick=()=>{if(!valid||!modal.open)return;S.rows13=[...rows,...pending];S.copyVersion=3;delta.forEach((p,i)=>{if(p)S.led.unshift({t:copyNames[i]+'（演示）',p,at:now(),s:1})});modal.close();render();toast(sum?'跟单积分 +'+sum:'时段已保存，未满部分继续累计')}
 }
 function add(){
 let el=document.createElement('div');el.className='period'
 el.innerHTML='<label>本金（USDT）<input type="number" required min="0.01" max="1000000" step="0.01" inputmode="decimal" placeholder="例如 500"></label><label>时长（小时）<input type="number" required min="0.01" max="10000" step="0.01" inputmode="decimal" placeholder="例如 24"></label>'+(pending.length||$('segments').children.length?'<button aria-label="移除时段">×</button>':'')
 $('segments').append(el);el.oninput=update;if(el.lastChild.tagName==='BUTTON')el.lastChild.onclick=()=>{el.remove();update()};update()
 }
 $('plus13').onclick=add;add()
}

function ledger17(){
 let html=S.led.map(l=>'<div class="entry17"><div>'+esc(l.t)+'<small>'+esc(l.at)+' · '+(l.task==='qplay'||l.task==='qend'||l.task==='qshare'||l.task==='qwhy'||l.task==='quiz'||l.k==='qwhy'||l.t==='已结束的赛季活动（演示）'?'赛季任务':'常规任务')+'</small></div><b>'+(l.wait?'审核中':'+'+l.p)+'</b></div>').join('')
 if(modal.open&&$('entries17')){$('entries17').innerHTML=html;return}
 popup('积分明细','<div id="entries17">'+html+'</div>')
}
function render(){
save7();
let d=S.done.qplay,m=IDS.find(i=>i.k===S.main),reg=TASKS.filter(t=>!t.s),st=missions(current),tab=S.tab
$('app').innerHTML=`<header><img src="logo.svg" alt="Mogo" class="mobile"><h1>积分</h1><button class="more" data-help>积分规则　?</button></header>
<div class="columns"><div class="work17">
<div class="types17" role="group" aria-label="任务类型">${[['s','赛季任务'],['r','常规任务']].map(([k,n])=>`<button aria-pressed="${tab===k}" data-tab="${k}">${n}</button>`).join('')}</div>
${tab==='s'?season():''}
<section class="paper list17"><div class="line"><h2>${tab==='s'?events[current][0]+' 任务':'长期开放'}</h2><small>${tab==='s'?st.filter(isDone).length+' / '+st.length+' 已完成':reg.filter(isDone).length+' / '+reg.length+' 已完成'}</small></div>
${tab==='r'?copyPanel():''}${(tab==='s'?st:reg).map(row).join('')}</section></div>
<aside class="side"><div class="paper"><div class="balance"><div class="line"><h2>我的积分</h2><button class="more" data-ledger>积分明细 ↗</button></div><div class="stats"><div class="sum">${total()}</div><small>本季 ${seasonPts()} 分</small></div>
</div><div class="profile17"><button class="ident split" data-ids>${symbol(m?({exp:'qplay',fol:'sim',aut:'pub',com:'inv'})[m.k]:'inv')}<div class="info">${m?'展示中 · '+m.n:'我的身份'}<small>已获得 ${S.ids.length}/4 · 可并存</small></div>›</button><div class="roles">${IDS.map(i=>`<button data-ids class="${S.ids.includes(i.k)?'got':''}">${S.main===i.k?'✓ ':''}${i.n}</button>`).join('')}</div></div>
<div class="collect split"><div class="line"><h2>我的徽章</h2><button class="more" data-all>全部徽章 ${S.badges.length}/9 ›</button></div><div class="medals">${[...S.badges.slice(-2),...BADGES.filter(b=>!S.badges.includes(b.k)).slice(0,Math.max(1,3-S.badges.length)).map(b=>b.k)].filter(Boolean).map(k=>{let i=BADGES.findIndex(b=>b.k===k);return medal(BADGES[i],i)}).join('')}</div></div></div></aside></div>
<div class="demo">交互演示 · 活动、积分和日期均为示例 · ${canSave?"进度保存在本浏览器":"关闭页面后进度不保留"}<button data-reset>重置演示</button></div>`
if(tab==='s')align7();if(modal.open&&$('entries17'))ledger17()
}
const quiz=[['Q-Day 的具体日期已经确定了吗？','尚未确定','已确定',0],['钱包余额刷新慢能证明发生了量子攻击吗？','可以','不能',1],['有人私信发来钱包升级链接，怎么办？','直接点开','在官方渠道核实',1],['客服索要助记词，能发给他吗？','不能','可以',0],['换一个更长的登录密码就能让钱包具备抗量子能力吗？','能','不能',1]]
function start(k){
if(k==='cat')return popup('全能店长猫 · 示例','<img src="cat.webp" alt="全能店长猫人格卡"><a class="plain" href="cat.png" download="全能店长猫.png">保存示例卡</a>')
let t=TASKS.find(t=>t.k===k)
if(k==='quiz')return question7(k);if(k==='qplay')remember(0)
let play=k==='qplay'||k==='qend',write=k==='qwhy'||k==='post'
popup(t.n,'<p>'+t.r+'</p>'+(play?'<a class="dark" href="'+game+'" target="_blank" rel="noopener">打开 Q-DAY ↗</a><p>游戏在新窗口打开。预览没有连接游戏账号，返回后可以模拟结算。</p>':k==='qshare'?'<img src="cat.webp" alt="示例卡">':write?'<textarea maxlength="250" rows="4" placeholder="'+(k==='qwhy'?'你在哪一刻开始怀疑小周？':'写下你的观点')+'"></textarea>':'')+'<small>只在本页演示，不发帖、不交易、不验证外部账号。</small><button class="green" data-confirm="'+k+'">'+(play?k==='qend'?'模拟新结局':'模拟通关':write?'模拟送审':k==='qshare'?'模拟好友已打开':'模拟完成')+(k==='qend'&&S.cnt.qend===1?'　2/3':'　+'+t.p+' 分')+'</button>')}
document.addEventListener('click',e=>{
const b=e.target.closest('button');if(!b)return;let a=b.dataset
if('calc'in a)calc10();if('ledger'in a)ledger17();if(a.tab){S.tab=a.tab;render();document.querySelector('[data-tab='+a.tab+']').focus({preventScroll:true})}
if(a.task)start(a.task)
if(a.confirm){let input=modal.querySelector('textarea');if(input&&!input.value.trim()){input.focus();input.placeholder='先写下你的想法';return}modal.close();act(a.confirm)}
if(a.event!==undefined&&live[+a.event])choose(+a.event)
if('events'in a)showEvents()
if(a.choice!==undefined)answer7(+a.choice)
if('all'in a)album();if(a.b!==undefined)detail(+a.b)
if('ids'in a)popup('展示身份','<p>可以同时拥有多个身份，选择一个展示。</p>'+IDS.map(i=>`<button class="ident" data-pick="${i.k}" ${S.ids.includes(i.k)?'':'disabled'}><div class="info">${i.n}<small>${i.how}</small></div>${S.main===i.k?'展示中':S.ids.includes(i.k)?'选择':'未解锁'}</button>`).join(''))
if(a.pick){S.main=a.pick;modal.close();render()}
if('help'in a)popup('积分规则','<p>跟单积分在常规任务里按赛季累计，试算分值为示例。常规任务长期开放，赛季任务随主题更换。每项奖励按任务说明发放，审核中的积分暂不计入总分。</p><p>每款游戏首次通关得 50 分。Q-DAY 集齐三个不同结局另得 50 分，分享卡片被打开得 30 分。完成问答得 30 分。完成本季全部已上线任务，获得赛季纪念徽章。</p><p>身份可以同时拥有，没有等级。预览在本浏览器保存任务和答题进度。审核中的提交不跨刷新保存，Q-DAY 只记录模拟结算。</p>')
if('reset'in a){epoch++;current=0;S=init();render();toast('演示已重置');scrollTo(0,0)}
})
render()


