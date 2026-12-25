const keys=['reward','cost','hours','eligible','finish','win','paid'],fields=[250,5,4,90,80,65,95]
const example=(title,values)=>({title,...Object.fromEntries(keys.map((k,i)=>[k,values[i]])),demo:true,skip:false})
let rows=local.get('tasks')??[example('CSV → JSON',fields),example('API docs',[180,0,2,100,85,90,95]),example('i18n',[500,15,8,75,80,40,85])],edit=-1
const profit=r=>r.reward*r.eligible*r.finish*r.win*r.paid/1e8-r.cost
const score=r=>profit(r)/Math.max(r.hours,.5)
function clean(r){
 if(typeof r.title!=='string'||!r.title.trim()||r.title.length>140||!keys.every((k,i)=>Number.isFinite(r[k])&&r[k]>=(i===2?.5:0)&&r[k]<=[1e8,1e8,1e5,100,100,100,100][i]))throw Error()
 const link=typeof r.link==='string'&&/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/issues\/\d+$/.test(r.link)?r.link:''
 return {title:r.title.trim(),...Object.fromEntries(keys.map(k=>[k,r[k]])),link,demo:r.demo===true,skip:r.skip===true}
}
function commit(){if(!local.set('tasks',rows))toast(L('error'));edit=-1;count();render()}
function render(){
 const cur=rows[edit],sorted=rows.map((r,i)=>({...r,i})).sort((a,b)=>Number(a.skip)-Number(b.skip)||score(b)-score(a))
 $main.innerHTML=head()+`<div class="layout"><article>
 <div class="row"><h2>EV / h　·　USD</h2><div class="actions">${btn('import',L('import')+' JSON')+btn('export',L('export'))}<input hidden id="file" type="file" accept=".json"></div></div>
 <div id="ranking">${sorted.map((r,j)=>`<div style="padding:17px 0;border-bottom:1px solid var(--line);opacity:${r.skip?.57:1}">
 <div class="row"><div><small>${r.demo?L('demo'):r.link?'GitHub':'#'+(j+1)}　$${r.reward} / ${r.hours} h</small>
 <b>${r.link?`<a href="${E(r.link)}" rel="noreferrer noopener" target="_blank">${E(r.title)} ↗</a>`:E(r.title)}</b></div>
 <b dir="ltr" style="font-size:1.4rem;color:var(--hi)">${r.skip?'—':score(r).toFixed(2)+' $/h'}</b></div>
 <div class="row" style="margin-top:10px"><small>EV　$${profit(r).toFixed(2)}</small><div class="actions">${btn('edit'+r.i,L('edit'))+btn('ban'+r.i,L(r.skip?'reset':'skip'))+btn('del'+r.i,L('del'))}</div></div></div>`).join('')||'—'}</div>
 <p style="margin-top:20px;font-size:.86rem">EV = ${L('reward')} × ${keys.slice(3).map(L).join(' × ')} − ${L('cost')}</p>
 </article><aside><form><label>${cur?L('edit'):'＋'} · ${L('name')}<input id="title" required maxlength="140" value="${E(cur?.title||'')}"></label>
 <div class="fields">${keys.map((k,i)=>`<label>${L(k)} ${i<2?'$':i>2?'%':''}<input required type="number" id="${k}" value="${cur?.[k]??fields[i]}" min="${i===2?.5:0}" max="${[1e8,1e8,1e5][i]??100}" step="any"></label>`).join('')}<div class="metric" dir="ltr"><small>EV / h</small><b id="live"></b></div></div>
 <div class="actions" style="margin-top:14px">${btn('save',L('save'),'primary')}<button type="button" id="reset">${L('reset')}</button></div></form></aside></div>`
 enableSearch()
 function values(){return {...cur,title:$('#title').value,...Object.fromEntries(keys.map(k=>[k,$('#'+k).valueAsNumber]))}}
 $('form').oninput=()=>{let s=score(values());$('#live').textContent=Number.isFinite(s)?s.toFixed(2):'—'};$('form').oninput()
 $('form').onsubmit=e=>{e.preventDefault();try{const r=clean(values());if(cur)rows[edit]=r;else rows.push(r);commit()}catch{toast(L('error'))}}
 $('#reset').onclick=()=>{edit=-1;render()}
 rows.forEach((r,i)=>{
  $('#ban'+i).onclick=()=>{r.skip=!r.skip;commit()}
  $('#del'+i).onclick=()=>{if(confirm(L('del')+' · '+r.title+'?')){rows.splice(i,1);commit()}}
  $('#edit'+i).onclick=()=>{edit=i;render();$('#title').focus()}
 })
 $('#import').onclick=()=>$('#file').click()
 $('#file').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>1e6)throw Error()
  const data=JSON.parse(await f.text());if(!Array.isArray(data)||data.length+rows.length>1000)throw Error()
  rows.push(...data.map(clean));commit()
 }catch{toast(L('error'))}}
 $('#export').onclick=()=>download('tasks.json',JSON.stringify(rows,null,2),'application/json')
}
function enableSearch(){
 $('#ranking').insertAdjacentHTML('beforebegin',`<details class="metric" style="margin-top:12px"><summary style="cursor:pointer">GitHub · ${L('search')}</summary>
 <p style="margin:12px 0">${L('notice')}</p><div class="actions"><input dir="ltr" style="flex:1;min-width:130px" id="repo" placeholder="owner/repo" aria-label="GitHub" maxlength="140">${btn('lookup',L('search'),'primary')}</div></details>`)
 $('#lookup').onclick=async e=>{
  const el=e.currentTarget,repo=$('#repo').value.trim()
  if(!/^[\w-]+\/[\w.-]+$/.test(repo))return toast(L('error'))
  const q='is:public is:issue is:open no:assignee bounty in:title repo:'+repo
  el.disabled=true;el.textContent='…'
  try{
   const res=await fetch('https://api.github.com/search/issues?per_page=50&q='+encodeURIComponent(q),{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(15000)})
   if(!res.ok)throw Error(res.status)
   const {items}=await res.json()
   if(!el.isConnected)return
   const incoming=[]
   for(const item of items){
    if(item.assignees?.length||rows.some(r=>r.link===item.html_url)||/pentest|exploit|vulnerability|hacking|security bounty|bug bounty/i.test(item.title))continue
    const amount=item.title.match(/\$\s*([0-9][0-9,]*(?:\.\d{1,2})?)(?![\w.])/)
    const r=clean({title:item.title.slice(0,140),link:item.html_url,reward:amount?Math.min(1e8,Number(amount[1].replaceAll(',',''))):0,cost:0,hours:4,eligible:0,finish:0,win:0,paid:0,skip:true})
    if(r.link)incoming.push(r)
   }
   if(incoming.length+rows.length>1000)throw Error()
   if(incoming.length){rows.push(...incoming);commit()}
   toast('GitHub　＋'+incoming.length)
  }catch(err){toast(L('error')+' · GitHub '+(/^\d+$/.test(err.message)?err.message:''))}
  finally{el.disabled=false;el.textContent=L('search')}
 }
}
