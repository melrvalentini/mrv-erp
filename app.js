'use strict';
const INIV='28'; // the version: the same number goes in index.html (data-v) and sw.js (CACHE)
/* INI — VALENTINI manufacturing and customers. Data: Supabase tables copied from Directus. */
const CFG={url:'https://tawsbbdlmzkigeusooiz.supabase.co',key:'sb_publishable_G62USD8x2PigApioMKbbTQ_nqYrnucH'};
const sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'ini.auth'}});
const V=document.getElementById('view'),NAV=document.getElementById('navlist'),NAVV=document.getElementById('navviews'),MB=document.getElementById('mbox'),MODAL=document.getElementById('modal');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>s?String(s).charAt(0).toUpperCase()+String(s).slice(1):'';
const S_=v=>v==null?'':String(v);

/* ---------- icons ---------- */
const P={
 contacts:'<rect x="4" y="3" width="16" height="18" rx="3"/><circle cx="12" cy="10" r="3"/><path d="M7.5 17c1-2 2.6-3 4.5-3s3.5 1 4.5 3"/>',
 opportunities:'<path d="M7 4l3 5H4z"/><path d="M17 4.5a2.6 2.6 0 0 1 2.6 2.6c0 2.2-2.6 3.9-2.6 3.9s-2.6-1.7-2.6-3.9A2.6 2.6 0 0 1 17 4.5z"/><circle cx="7" cy="17" r="3"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
 transactions:'<path d="M3 4h2l2.4 11h10.2L20 8H7"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/><path d="M14 4v5M11.5 6.5h5"/>',
 items:'<rect x="5" y="6" width="14" height="14" rx="2.5"/><path d="M9 6V3.5h6V6M9 10v6M12 10v6M15 10v6"/>',
 item_movements:'<path d="M5 6l6 6-6 6M12 6l6 6-6 6"/>',
 products:'<ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-6"/>',
 final:'<path d="M7 3.5h10v17l-5-4-5 4z"/>',
 manufacturing:'<path d="M4 5h12v6H4zM16 7h3l1 2M8 11v5h4v-5M9 16v4h2"/>',
 mo:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9h16M10 9v11M13 13h4M13 16h4"/>',
 bom:'<path d="M3.5 6.5a2 2 0 0 1 2-2H10l2 2.5h6.5a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/><path d="M12 10.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1.1-2 1.1.4-2.2-1.6-1.5 2.2-.3z"/>',
 junction:'<path d="M4 12h16M7 9l-3 3 3 3M17 9l3 3-3 3"/>',
 po:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9h16M9 4v5M8 13h8M8 16h5"/>',
 stock_movements:'<path d="M6 6l6 6-6 6M13 6l6 6-6 6"/>',
 activities:'<path d="M4 7h10M4 12h12M4 17h8"/><circle cx="18.5" cy="6.5" r="3"/><path d="M17.2 6.5l.9.9 1.7-1.8"/>',
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',
 search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
 filter:'<path d="M4 7h16M7 12h10M10 17h4"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 open:'<path d="M14 5h5v5M19 5l-8 8M17 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h4"/>',
 chev:'<path d="M7 10l5 5 5-5"/>',
 refresh:'<path d="M19 12a7 7 0 1 1-2.1-5M19 4v4h-4"/>'
};
const ic=(k,s=18)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]||''}</svg>`;

/* ---------- status ---------- */
const ST={draft:['Draft','gray'],published:['Published','green'],archived:['Archived','mute'],ready:['Ready','green'],finished:['Finished','blue'],manufacturing:['Manufacturing','orange'],blocked:['Blocked','red'],received:['Received','blue'],in_progress:['In progress','orange']};
const stLabel=(t,v)=>(C[t]&&C[t].stLabels&&C[t].stLabels[v])||(ST[v]?ST[v][0]:cap(S_(v).replace(/_/g,' ')));
const stColor=v=>ST[v]?ST[v][1]:'alu';
const pill=(t,v)=>v==null||v===''?'<span class="dim">--</span>':`<span class="pill p-${stColor(v)}"><i></i>${esc(stLabel(t,v))}</span>`;
function statusOpts(t){const f=C[t].fields.find(x=>x.k==='status');const base=(f&&f.opts)||['draft','published','archived'];const s=new Set(base);for(const r of rows(t))if(r.status)s.add(r.status);return[...s]}

/* ---------- data ---------- */
let DB={},IDX={},USER=null,EMAIL='',MEMBERS=[],LOADED=0,AUTHED=false,LOADING=false,NOACCESS=false;
const TABLES=['contacts','opportunities','contacts_opportunities','transactions','products_transactions','items','item_movements','item_movements_contacts','products','bom','products_bom_in','products_bom_out','bom_products_line','mo','po','products_po','stock_movements','stock_movements_initiator','ini_views'];
const rows=t=>DB[t]||[];
function reindex(t){const m=new Map();for(const r of rows(t))m.set(S_(r.id),r);IDX[t]=m}
const get=(t,id)=>id==null||id===''?null:(IDX[t]||new Map()).get(S_(id))||null;
let EDITS=0;
function put(t,r){EDITS++;const a=DB[t]||(DB[t]=[]);const i=a.findIndex(x=>S_(x.id)===S_(r.id));if(i>=0)a[i]=r;else a.push(r);reindex(t);saveCache()}
function drop(t,id){EDITS++;DB[t]=rows(t).filter(x=>S_(x.id)!==S_(id));reindex(t);saveCache()}
function saveCache(){if(!USER)return;try{localStorage.setItem('ini.cache.'+USER,JSON.stringify({at:LOADED,db:DB,members:MEMBERS}))}catch(e){}}
function loadCache(u){try{const c=JSON.parse(localStorage.getItem('ini.cache.'+u)||'null');if(c&&c.db){DB=c.db;MEMBERS=c.members||[];LOADED=c.at||0;for(const t of TABLES)reindex(t);return true}}catch(e){}return false}
async function loadAll(){
 if(LOADING)return;LOADING=true;status('Loading…');
 try{
  const res=await Promise.all(TABLES.map(t=>sb.from(t).select('*').range(0,9999)).concat([sb.from('ini_members').select('user_id,display_name')]));
  const bad=res.find(r=>r.error);if(bad)throw bad.error;
  const nd={};TABLES.forEach((t,i)=>nd[t]=res[i].data||[]);
  MEMBERS=res[TABLES.length].data||[];NOACCESS=!MEMBERS.some(m=>m.user_id===USER);
  DB=nd;for(const t of TABLES)reindex(t);LOADED=Date.now();saveCache();status('');
 }catch(e){status(navigator.onLine?'Couldn’t load: '+(e.message||e):'Offline. Showing what was saved on this device.',true)}
 finally{LOADING=false}
 render();
}
function status(m,warn){const e=document.getElementById('sync');if(e){e.textContent=m||'';e.classList.toggle('warn',!!warn)}}
function errText(e){const m=(e&&(e.message||e.details))||String(e);
 if(!navigator.onLine)return'You’re offline, so this wasn’t saved.';
 if(/duplicate key/i.test(m))return'That code is already used.';
 if(/foreign key/i.test(m))return'Another record still points to this one.';
 if(/row-level security|permission denied/i.test(m))return'This account can’t change that.';
 if(/invalid input syntax/i.test(m))return'One of the values isn’t in the right format.';
 return m}
let WRITES=0;
const busy=async f=>{WRITES++;try{return await f}finally{WRITES--}};
async function ins(t,o){const{data,error}=await busy(sb.from(t).insert(o).select().single());if(error)throw error;put(t,data);return data}
async function upd(t,id,p){const{data,error}=await busy(sb.from(t).update(p).eq('id',id).select().single());if(error)throw error;put(t,data);return data}
async function del(t,id){const{error}=await busy(sb.from(t).delete().eq('id',id));if(error)throw error;drop(t,id)}

/* ---------- formatting ---------- */
const nm=c=>{if(!c)return'';const n=[c.first_name,c.last_name].filter(Boolean).join(' ');return n&&c.company?n+' · '+c.company:n||c.company||c.email||'Contact'};
const d8=d=>d?new Date(d):null;
const fmtDate=d=>d?d8(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'';
const fmtDT=d=>d?d8(d).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';
function ago(d){if(!d)return'';const s=(Date.now()-d8(d))/1000;if(s<60)return'just now';const m=s/60;if(m<60)return Math.round(m)+' min ago';const h=m/60;if(h<24)return Math.round(h)+' h ago';const dd=h/24;if(dd<2)return'yesterday';if(dd<30)return Math.round(dd)+' days ago';const mo=dd/30.44;if(mo<11.5)return Math.round(mo)+' months ago';const y=dd/365.25,f=y-Math.floor(y);if(f<.25)return'about '+Math.floor(y)+(Math.floor(y)>1?' years':' year')+' ago';if(f<.75)return'over '+Math.floor(y)+(Math.floor(y)>1?' years':' year')+' ago';return'almost '+Math.ceil(y)+' years ago'}
const num=v=>v==null||v===''?'':String(+v===+v?+v:v);
const tagsOf=v=>Array.isArray(v)?v:(typeof v==='string'&&v?(()=>{try{const a=JSON.parse(v);return Array.isArray(a)?a:[v]}catch(e){return[v]}})():[]);
function who(id){if(!id)return'Someone outside INI';const m=MEMBERS.find(x=>x.user_id===id);if(m)return m.display_name;return'Directus user'}

/* ---------- schema ---------- */
const bomTitle=r=>{if(!r)return'';if(r.name)return r.name;const outs=rows('products_bom_out').filter(j=>S_(j.bom_id)===S_(r.id)&&j.products_id).map(j=>{const p=get('products',j.products_id);return p?p.name||p.id:j.products_id});if(outs.length)return'BOM → '+outs.join(', ');const l=(r.processes||'').split('\n')[0].trim();return l?'BOM · '+(l.length>40?l.slice(0,40)+'…':l):'BOM '+S_(r.id).slice(0,8)};
const prodTitle=r=>r?(r.name?r.id+' · '+r.name:S_(r.id)):'';
const itemCustomer=r=>{const m=rows('item_movements').find(x=>S_(x.item)===S_(r.id));const tr=m&&get('transactions',m.transactions);return tr?get('contacts',tr.contact):null};
const junTitle=(r,a)=>[bomTitle(get('bom',r.bom_id)),prodTitle(get('products',r.products_id))].filter(Boolean).join('  ·  ')||'Line '+r.id;
const created={k:'date_created',label:'Date created',type:'date'},updated={k:'date_updated',label:'Date updated',type:'date'};
const colCreated={label:'Date created',v:r=>r.date_created||'',h:r=>`<span title="${esc(fmtDT(r.date_created))}">${esc(ago(r.date_created))}</span>`};
const colStatus=t=>({label:'Status',v:r=>stLabel(t,r.status),h:r=>pill(t,r.status),f:'status'});
const C={
 contacts:{label:'Contacts',one:'contact',icon:'contacts',title:r=>nm(r),sort:['last_name',1],
  fields:[{k:'company',label:'Company',type:'text'},{k:'first_name',label:'First name',type:'text'},{k:'last_name',label:'Last name',type:'text'},{k:'email',label:'Email',type:'text',input:'email'},{k:'phone_number',label:'Phone',type:'text',input:'tel'},{k:'whatsapp',label:'WhatsApp',type:'text',input:'tel'},{k:'facebook_account',label:'Facebook',type:'text'},{k:'way',label:'How to reach them',type:'tags',opts:['sms','email','whatsapp','phone','facebook']},{k:'notion_url',label:'Notion page',type:'url'},{k:'note',label:'Note',type:'textarea'},created,updated],
  cols:[{label:'Company',v:r=>r.company||''},{label:'First name',v:r=>r.first_name||''},{label:'Last name',v:r=>r.last_name||''},{label:'Email',v:r=>r.email||''},{label:'Phone',v:r=>r.phone_number||r.whatsapp||''},{label:'Reach by',v:r=>tagsOf(r.way).join(', ')},colCreated],
  rel:[{kind:'o2m',label:'Supplied products',target:'products',fk:'supplier'},{kind:'o2m',label:'Transactions',target:'transactions',fk:'contact'},{kind:'m2m',label:'Customer insights',junction:'contacts_opportunities',here:'contacts_id',there:'opportunities_id',target:'opportunities'},{kind:'o2m',label:'Purchase & quotes',target:'po',fk:'contact'},{kind:'m2m',label:'Item movements',junction:'item_movements_contacts',here:'contacts_id',there:'item_movements_id',target:'item_movements'}]},
 opportunities:{label:'Customer Insights',one:'customer insight',icon:'opportunities',title:r=>r.name||'Insight '+r.id,sort:['date_created',-1],
  fields:[{k:'name',label:'Insight',type:'textarea'},{k:'status',label:'Status',type:'status',opts:['draft','published','archived']},created],
  cols:[{label:'Insight',v:r=>r.name||''},colStatus('opportunities'),{label:'Contacts',v:r=>rows('contacts_opportunities').filter(j=>j.opportunities_id===r.id).map(j=>nm(get('contacts',j.contacts_id))).filter(Boolean).join(', ')},colCreated],
  rel:[{kind:'m2m',label:'Contacts',junction:'contacts_opportunities',here:'opportunities_id',there:'contacts_id',target:'contacts'}]},
 transactions:{label:'Transactions',one:'transaction',icon:'transactions',title:r=>(nm(get('contacts',r.contact))||'No contact')+' · '+(fmtDate(r.date_created)||'new'),sort:['date_created',-1],
  fields:[{k:'contact',label:'Contact',type:'m2o',target:'contacts'},{k:'status',label:'Status',type:'status',opts:['draft','published','archived']},{k:'total',label:'Total',type:'number'},{k:'stripe_id',label:'Stripe ID',type:'text'},{k:'shipping_name',label:'Shipping name',type:'text'},{k:'shipping_address',label:'Shipping address',type:'text'},{k:'billing_adress',label:'Billing address',type:'text'},created,updated],
  cols:[{label:'Contact',v:r=>nm(get('contacts',r.contact)),f:'contact'},colStatus('transactions'),{label:'Total',v:r=>r.total==null?'':+r.total,h:r=>esc(num(r.total))},{label:'Products',v:r=>rows('products_transactions').filter(j=>S_(j.transactions_id)===S_(r.id)).map(j=>j.products_id).filter(Boolean).join(', ')},{label:'Shipping name',v:r=>r.shipping_name||''},colCreated],
  rel:[{kind:'m2m',label:'Products',junction:'products_transactions',here:'transactions_id',there:'products_id',target:'products'},{kind:'o2m',label:'Item movements',target:'item_movements',fk:'transactions'}]},
 items:{label:'Items',one:'item',icon:'items',title:r=>r.code||'Item',sort:['code',1],
  stLabels:{ready:'Ready for shipping',received:'Customer Received'},
  fields:[{k:'code',label:'Code',type:'text'},{k:'product',label:'Product',type:'m2o',target:'products'},{k:'status',label:'Status',type:'status',opts:['draft','manufacturing','ready','blocked','received']},{k:'note',label:'Note',type:'textarea'},created,updated],
  cols:[{label:'Code',v:r=>r.code||''},{label:'Product',v:r=>r.product||'',f:'product'},colStatus('items'),{label:'Name',v:r=>(get('products',r.product)||{}).name||''},{label:'First name',v:r=>(itemCustomer(r)||{}).first_name||''},{label:'Last name',v:r=>(itemCustomer(r)||{}).last_name||''},colCreated],
  rel:[{kind:'o2m',label:'Movement',target:'item_movements',fk:'item',max:1}]},
 item_movements:{label:'Item Movements',one:'item movement',icon:'item_movements',parent:'items',title:r=>cap(r.type||'movement')+' · '+((get('items',r.item)||{}).code||'no item'),sort:['date_created',-1],
  fields:[{k:'item',label:'Item',type:'m2o',target:'items',unique:true},{k:'type',label:'Type',type:'select',opts:['sold','internal']},{k:'transactions',label:'Transaction',type:'m2o',target:'transactions'},{k:'status',label:'Status',type:'status',opts:['draft','published','archived']},{k:'note',label:'Note',type:'textarea'},created,updated],
  cols:[{label:'Item',v:r=>(get('items',r.item)||{}).code||''},{label:'Type',v:r=>cap(r.type||''),f:'type'},colStatus('item_movements'),{label:'Customer',v:r=>nm(get('contacts',(get('transactions',r.transactions)||{}).contact))},colCreated],
  rel:[{kind:'m2m',label:'Contacts',junction:'item_movements_contacts',here:'item_movements_id',there:'contacts_id',target:'contacts'}]},
 products:{label:'Products',one:'product',icon:'products',pk:'text',title:r=>prodTitle(r),sort:['id',1],
  fields:[{k:'id',label:'Code',type:'pk'},{k:'name',label:'Name',type:'text'},{k:'status',label:'Status',type:'status',opts:['draft','published','archived']},{k:'selling',label:'Selling',type:'bool'},{k:'supplier',label:'Supplier',type:'m2o',target:'contacts'},{k:'stock',label:'Stock',type:'number'},{k:'minimum',label:'Minimum',type:'number'},{k:'need',label:'Need',type:'number'},{k:'aquiring',label:'Acquiring',type:'tags',opts:['purchase','assembly']},{k:'note',label:'Note',type:'textarea'},created,updated],
  cols:[{label:'Code',v:r=>S_(r.id)},{label:'Name',v:r=>r.name||''},colStatus('products'),{label:'Stock',v:r=>r.stock==null?'':+r.stock,h:r=>esc(num(r.stock))},{label:'Minimum',v:r=>r.minimum==null?'':+r.minimum,h:r=>esc(num(r.minimum))},{label:'Need',v:r=>r.need==null?'':+r.need,h:r=>esc(num(r.need))},{label:'Supplier',v:r=>nm(get('contacts',r.supplier)),f:'supplier'},{label:'Acquiring',v:r=>tagsOf(r.aquiring).join(', ')},{label:'Selling',v:r=>r.selling===true?'Yes':r.selling===false?'No':'',f:'selling'}],
  rel:[{kind:'o2m',label:'Items',target:'items',fk:'product'},{kind:'o2m',label:'Stock movements',target:'stock_movements',fk:'product'},{kind:'m2m',label:'Used in bills of materials',junction:'products_bom_in',here:'products_id',there:'bom_id',target:'bom',extra:[{k:'multiple',label:'Qty'}]},{kind:'m2m',label:'Made by bills of materials',junction:'products_bom_out',here:'products_id',there:'bom_id',target:'bom',extra:[{k:'multiple',label:'Qty'}]},{kind:'m2m',label:'BOM product lines',junction:'bom_products_line',here:'products_id',there:'bom_id',target:'bom'},{kind:'m2m',label:'Purchase & quotes',junction:'products_po',here:'products_id',there:'po_id',target:'po'},{kind:'m2m',label:'Transactions',junction:'products_transactions',here:'products_id',there:'transactions_id',target:'transactions'}]},
 mo:{label:'Manufacturing Orders',one:'manufacturing order',icon:'mo',parent:'manufacturing',title:r=>r.name||'MO · '+bomTitle(get('bom',r.bom)).replace(/^BOM → /,'')+' · '+fmtDate(r.date_created),sort:['date_created',-1],
  fields:[{k:'name',label:'Name',type:'text'},{k:'status',label:'Status',type:'status',opts:['draft','ready','in_progress','finished','archived']},{k:'bom',label:'Bill of materials',type:'m2o',target:'bom'},{k:'finished',label:'Finished',type:'number'},{k:'products_processes',label:'Products and processes',type:'textarea'},{k:'notes',label:'Notes',type:'textarea'},created,updated],
  cols:[{label:'Name',v:r=>r.name||''},colStatus('mo'),{label:'Bill of materials',v:r=>bomTitle(get('bom',r.bom)),f:'bom'},{label:'Finished',v:r=>r.finished==null?'':+r.finished,h:r=>esc(num(r.finished))},colCreated],
  rel:[{kind:'m2arev',label:'Stock movements',junction:'stock_movements_initiator',here:'stock_movements_id',target:'stock_movements'}]},
 bom:{label:'Bills of Materials',one:'bill of materials',icon:'bom',parent:'manufacturing',title:r=>bomTitle(r),sort:['date_created',-1],
  fields:[{k:'name',label:'Name',type:'text'},{k:'status',label:'Status',type:'status',opts:['draft','published','archived']},{k:'processes',label:'Processes',type:'textarea'},created,updated],
  cols:[{label:'Bill of materials',v:r=>bomTitle(r)},colStatus('bom'),{label:'Products in',v:r=>rows('products_bom_in').filter(j=>S_(j.bom_id)===S_(r.id)).map(j=>j.products_id+(j.multiple!=null?' ×'+num(j.multiple):'')).join(', ')},{label:'Products out',v:r=>rows('products_bom_out').filter(j=>S_(j.bom_id)===S_(r.id)).map(j=>j.products_id+(j.multiple!=null?' ×'+num(j.multiple):'')).join(', ')},colCreated],
  rel:[{kind:'m2m',label:'Products in',junction:'products_bom_in',here:'bom_id',there:'products_id',target:'products',extra:[{k:'multiple',label:'Qty'}]},{kind:'m2m',label:'Products out',junction:'products_bom_out',here:'bom_id',there:'products_id',target:'products',extra:[{k:'multiple',label:'Qty'}]},{kind:'m2m',label:'Product lines',junction:'bom_products_line',here:'bom_id',there:'products_id',target:'products'},{kind:'o2m',label:'Manufacturing orders',target:'mo',fk:'bom'}]},
 products_bom_in:{label:'Products Bom In',one:'BOM input',icon:'junction',parent:'bom',junc:true,title:r=>junTitle(r),sort:['id',1],
  fields:[{k:'bom_id',label:'Bill of materials',type:'m2o',target:'bom'},{k:'products_id',label:'Product',type:'m2o',target:'products'},{k:'multiple',label:'Quantity',type:'number'}],
  cols:[{label:'Bill of materials',v:r=>bomTitle(get('bom',r.bom_id)),f:'bom_id'},{label:'Product',v:r=>prodTitle(get('products',r.products_id))||S_(r.products_id),f:'products_id'},{label:'Quantity',v:r=>r.multiple==null?'':+r.multiple,h:r=>esc(num(r.multiple))}],rel:[]},
 products_bom_out:{label:'Products Bom Out',one:'BOM output',icon:'junction',parent:'bom',junc:true,title:r=>junTitle(r),sort:['id',1],
  fields:[{k:'bom_id',label:'Bill of materials',type:'m2o',target:'bom'},{k:'products_id',label:'Product',type:'m2o',target:'products'},{k:'multiple',label:'Quantity',type:'number'}],
  cols:[{label:'Bill of materials',v:r=>bomTitle(get('bom',r.bom_id)),f:'bom_id'},{label:'Product',v:r=>prodTitle(get('products',r.products_id))||S_(r.products_id),f:'products_id'},{label:'Quantity',v:r=>r.multiple==null?'':+r.multiple,h:r=>esc(num(r.multiple))}],rel:[]},
 bom_products_line:{label:'Bom Products Line',one:'BOM product line',icon:'junction',parent:'bom',junc:true,title:r=>junTitle(r),sort:['id',1],
  fields:[{k:'bom_id',label:'Bill of materials',type:'m2o',target:'bom'},{k:'products_id',label:'Product',type:'m2o',target:'products'},{k:'status',label:'Status',type:'status',opts:['draft','published','archived']}],
  cols:[{label:'Bill of materials',v:r=>bomTitle(get('bom',r.bom_id)),f:'bom_id'},{label:'Product',v:r=>prodTitle(get('products',r.products_id))||S_(r.products_id),f:'products_id'},colStatus('bom_products_line')],rel:[]},
 po:{label:'Purchase & Quotes',one:'purchase or quote',icon:'po',title:r=>r.name||'PO #'+r.id,sort:['id',-1],
  fields:[{k:'name',label:'Name',type:'text'},{k:'status',label:'Status',type:'status',opts:['draft','published','finished','archived']},{k:'contact',label:'Supplier or contact',type:'m2o',target:'contacts'},{k:'quantity',label:'Quantity',type:'number',int:true},created,updated],
  cols:[{label:'Name',v:r=>r.name||'#'+r.id},colStatus('po'),{label:'Contact',v:r=>nm(get('contacts',r.contact)),f:'contact'},{label:'Quantity',v:r=>r.quantity==null?'':+r.quantity,h:r=>esc(num(r.quantity))},{label:'Products',v:r=>rows('products_po').filter(j=>S_(j.po_id)===S_(r.id)).map(j=>j.products_id).filter(Boolean).join(', ')},colCreated],
  rel:[{kind:'m2m',label:'Products',junction:'products_po',here:'po_id',there:'products_id',target:'products'},{kind:'m2arev',label:'Stock movements',junction:'stock_movements_initiator',here:'stock_movements_id',target:'stock_movements'}]},
 stock_movements:{label:'Stock Movements',one:'stock movement',icon:'stock_movements',title:r=>[cap(r.type||'movement'),r.product,r.quantity!=null?num(r.quantity):''].filter(Boolean).join(' · '),sort:['date_created',-1],
  fields:[{k:'product',label:'Product',type:'m2o',target:'products'},{k:'type',label:'Type',type:'select',opts:['purchase','manufacturing','adjustment']},{k:'quantity',label:'Quantity',type:'number'},{k:'status',label:'Status',type:'status',opts:['draft','published','archived']},{k:'note',label:'Note',type:'textarea'},created,updated],
  cols:[{label:'Product',v:r=>prodTitle(get('products',r.product))||S_(r.product),f:'product'},{label:'Type',v:r=>cap(r.type||''),f:'type'},{label:'Quantity',v:r=>r.quantity==null?'':+r.quantity,h:r=>esc(num(r.quantity))},colStatus('stock_movements'),{label:'Started by',v:r=>rows('stock_movements_initiator').filter(j=>S_(j.stock_movements_id)===S_(r.id)).map(j=>{const x=get(j.collection,j.item);return x&&C[j.collection]?C[j.collection].title(x):(j.collection||'')+' '+(j.item||'')}).join(', ')},{label:'Note',v:r=>r.note||''},colCreated],
  rel:[{kind:'m2a',label:'Started by',junction:'stock_movements_initiator',here:'stock_movements_id',allowed:['mo','po']}]}
};
for(const t in C)C[t].t=t;
const JUNC={contacts_opportunities:['contacts_id','contacts','opportunities_id','opportunities'],products_transactions:['products_id','products','transactions_id','transactions'],item_movements_contacts:['item_movements_id','item_movements','contacts_id','contacts'],products_po:['products_id','products','po_id','po'],products_bom_in:['products_id','products','bom_id','bom'],products_bom_out:['products_id','products','bom_id','bom'],bom_products_line:['products_id','products','bom_id','bom'],stock_movements_initiator:['stock_movements_id','stock_movements','item','*']};

/* ---------- navigation ---------- */
const NAVTREE=[
 {r:'c/contacts',t:'contacts',kids:[{r:'c/opportunities',t:'opportunities'}]},
 {r:'c/transactions',t:'transactions'},
 {r:'c/items',t:'items',kids:[{r:'c/item_movements',t:'item_movements'}]},
 {r:'c/products',t:'products',kids:[{r:'c/products?final',label:'Final Products',icon:'final'}]},
 {folder:'manufacturing',label:'Manufacturing',icon:'manufacturing',kids:[{r:'c/mo',t:'mo'},{r:'c/bom',t:'bom',kids:[{r:'c/products_bom_in',t:'products_bom_in'},{r:'c/products_bom_out',t:'products_bom_out'},{r:'c/bom_products_line',t:'bom_products_line'}]}]},
 {r:'c/po',t:'po'},
 {r:'c/stock_movements',t:'stock_movements'},
 {r:'activities',label:'Activities',icon:'activities'}
];
let OPEN=JSON.parse(localStorage.getItem('ini.navopen')||'{"c/contacts":true,"c/items":true,"c/products":true,"manufacturing":true,"c/bom":true}');
function navHTML(list,depth){return list.map(n=>{const key=n.r||n.folder;const lab=n.label||C[n.t].label;const ico=n.icon||C[n.t].icon;const cur=route();const on=n.r&&(cur.raw===n.r||(cur.raw.startsWith(n.r+'/')&&!n.r.includes('?')));
 const tog=n.kids?`<button class="ntog${OPEN[key]?' on':''}" data-tog="${key}" aria-label="${OPEN[key]?'Close':'Open'} ${esc(lab)}" aria-expanded="${!!OPEN[key]}">${ic('chev',16)}</button>`:'';
 const main=n.r?`<a href="#/${n.r}" class="nl${on?' cur':''}" style="padding-left:${10+depth*18}px"${on?' aria-current="page"':''}><span class="ni ni-${ico}">${ic(ico)}</span><span class="nt">${esc(lab)}</span></a>`:`<button class="nl" data-tog="${key}" style="padding-left:${10+depth*18}px" aria-expanded="${!!OPEN[key]}"><span class="ni ni-${ico}">${ic(ico)}</span><span class="nt">${esc(lab)}</span></button>`;
 return `<div class="ni-row">${main}${tog}</div>${n.kids&&OPEN[key]?navHTML(n.kids,depth+1):''}`}).join('')}
let NAVH='';
function drawNav(){NAV.innerHTML=navHTML(NAVTREE,0);
 const cur=route();const cards=views().map(v=>{const on=cur.kind==='v'&&cur.t===S_(v.id);return`<a class="vcard${on?' cur':''}" href="#/v/${encodeURIComponent(v.id)}"${on?' aria-current="page"':''}>${vpic(v)?`<img src="${esc(vpic(v))}" alt="">`:''}<b>${esc(v.name||v.id)}</b></a>`}).join('');if(cards!==NAVH)NAVV.innerHTML=NAVH=cards}
NAVV.addEventListener('click',e=>{if(e.target.closest('a'))document.body.classList.remove('navon')});
NAV.addEventListener('click',e=>{const b=e.target.closest('[data-tog]');if(b){e.preventDefault();OPEN[b.dataset.tog]=!OPEN[b.dataset.tog];localStorage.setItem('ini.navopen',JSON.stringify(OPEN));drawNav();return}if(e.target.closest('a'))document.body.classList.remove('navon')});
document.getElementById('scrim').addEventListener('click',()=>document.body.classList.remove('navon'));

/* ---------- routing ---------- */
function route(){const h=decodeURIComponent(location.hash.replace(/^#\/?/,''))||'c/items';const[path,q]=h.split('?');const p=path.split('/');return{raw:h,kind:p[0],t:p[1],id:p.slice(2).join('/'),q:q||''}}
const go=h=>{if(location.hash==='#/'+h)render();else location.hash='#/'+h};
window.addEventListener('hashchange',()=>{F=null;render();window.scrollTo(0,0)});

/* ---------- list ---------- */
const LS={};
function lst(t,q){const k=t+(q==='final'?'?final':'');return LS[k]||(LS[k]={q:'',sort:null,f:{},show:false})}
function listRows(t,q){const s=lst(t,q);let a=rows(t).filter(r=>!C[t].junc||r.bom_id!=null||r.products_id!=null);
 if(q==='final')a=a.filter(r=>r.selling===true);
 const cols=C[t].cols;
 for(const[k,v]of Object.entries(s.f)){if(v==='')continue;const c=cols.find(x=>x.f===k);a=a.filter(r=>k==='selling'?(v==='yes'?r.selling===true:v==='no'?r.selling===false:r.selling==null):S_(r[k])===v)}
 if(s.q){const w=s.q.toLowerCase().split(/\s+/).filter(Boolean);a=a.filter(r=>{const txt=cols.map(c=>S_(c.v(r))).join(' ').toLowerCase()+' '+S_(r.note||r.notes||'').toLowerCase();return w.every(x=>txt.includes(x))})}
 const so=s.sort||{c:-1,k:C[t].sort[0],d:C[t].sort[1]};
 const val=so.c>=0?r=>cols[so.c].v(r):r=>r[so.k];
 a=a.slice().sort((x,y)=>{const A=val(x),B=val(y);if(A===B)return 0;if(A===''||A==null)return 1;if(B===''||B==null)return -1;return(typeof A==='number'&&typeof B==='number'?A-B:S_(A).localeCompare(S_(B),undefined,{numeric:true}))*so.d});
 return a}
function tbody(t,q){const a=listRows(t,q);const cols=C[t].cols;
 return a.length?a.map(r=>`<tr data-open="${esc(r.id)}" tabindex="0">${cols.map((c,i)=>{const h=c.h?c.h(r):esc(c.v(r));return`<td${i===0?' class="first"':''}>${h===''||h==null?'<span class="dim">--</span>':h}</td>`}).join('')}</tr>`).join(''):`<tr><td colspan="${cols.length}" class="none">${rows(t).length?'Nothing matches.':'Nothing here yet.'}</td></tr>`}
function countText(t,q){const n=listRows(t,q).length;return`${n} ${n===1?cap(C[t].one):C[t].label}`}
function filtHTML(t,q){const s=lst(t,q);const fs=C[t].cols.filter(c=>c.f);if(!fs.length)return'<p class="note">Nothing to filter by here.</p>';
 return`<div class="fbar">${fs.map(c=>{let opts;if(c.f==='status')opts=statusOpts(t).map(v=>[v,stLabel(t,v)]);else if(c.f==='selling')opts=[['yes','Yes'],['no','No'],['unset','Not set']];else{const fld=C[t].fields.find(f=>f.k===c.f);if(fld&&fld.type==='m2o')opts=[...new Set(rows(t).map(r=>r[c.f]).filter(v=>v!=null).map(S_))].map(v=>{const x=get(fld.target,v);return[v,x?C[fld.target].title(x):v]}).sort((a,b)=>a[1].localeCompare(b[1]));else opts=[...new Set(rows(t).map(r=>r[c.f]).filter(v=>v!=null&&v!=='').map(S_))].map(v=>[v,cap(v)])}
 return`<label class="fsel"><span>${esc(c.label)}</span><select data-filt="${c.f}"><option value="">All</option>${opts.map(([v,l])=>`<option value="${esc(v)}"${s.f[c.f]===v?' selected':''}>${esc(l)}</option>`).join('')}</select></label>`}).join('')}${Object.values(s.f).some(v=>v)?'<button class="btn" data-clearf="1">Clear filters</button>':''}</div>`}
const RSVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/></svg>';
const rbtn=()=>`<button class="rnd${LOADING?' spin':''}" data-rf="1" aria-label="Refresh" title="Refresh">${RSVG}</button>`;
function pageHead(icon,crumb,title,extra,pre){return`<header class="ph"><button class="menu ico" data-menu="1" aria-label="Menu">${ic('menu',20)}</button><span class="pico ni-${icon}">${ic(icon,20)}</span><div class="pt"><small>${esc(crumb)}</small><h1>${esc(title)}</h1></div><span class="sp"></span>${pre||''}${rbtn()}${extra||''}</header>`}
function crumbOf(t){const c=C[t];if(c.parent==='manufacturing')return'Manufacturing';if(c.parent)return C[c.parent].label;return'VALENTINI'}
function renderList(t,q){const s=lst(t,q);const final=q==='final';const title=final?'Final Products':C[t].label;
 const so=s.sort||{c:-1};
 V.innerHTML=pageHead(final?'final':C[t].icon,final?'Products':crumbOf(t),title,`<div class="srch"><span>${ic('search',17)}</span><input id="q" type="search" placeholder="Search" aria-label="Search ${esc(title)}" value="${esc(s.q)}"><button class="ico${s.show||Object.values(s.f).some(v=>v)?' on':''}" id="fbtn" aria-label="Filter" aria-expanded="${s.show}">${ic('filter',17)}</button></div><a class="plus" href="#/c/${t}/new${final?'?selling':''}" aria-label="New ${esc(C[t].one)}">${ic('plus',22)}</a>`,`<span class="count" id="cnt">${esc(countText(t,q))}</span>`)+
 (s.show?`<div class="fwrap">${filtHTML(t,q)}</div>`:'')+
 (final?'<p class="note pad">Products marked as selling.</p>':'')+
 `<div class="tw"><table class="tbl"><thead><tr>${C[t].cols.map((c,i)=>`<th${i===0?' class="first"':''}><button data-sort="${i}">${esc(c.label)}${so.c===i?`<span class="sarr">${so.d>0?'↑':'↓'}</span>`:''}</button></th>`).join('')}</tr></thead><tbody id="tb">${tbody(t,q)}</tbody></table></div>`;
}

/* ---------- record ---------- */
let F=null;
function startForm(t,id,q){const r=id==='new'?null:get(t,id);const vals=r?JSON.parse(JSON.stringify(r)):{status:(C[t].fields.find(f=>f.k==='status')||{}).opts?.[0]||undefined};
 if(!r){if(!C[t].fields.some(f=>f.k==='status'))delete vals.status;const p=new URLSearchParams(q);for(const[k,v]of p){if(k==='selling')vals.selling=true;else if(C[t].fields.some(f=>f.k===k))vals[k]=v}}
 F={t,id,isNew:!r,orig:JSON.parse(JSON.stringify(vals)),vals}}
const dirtyKeys=()=>F?Object.keys(F.vals).filter(k=>JSON.stringify(F.vals[k]??null)!==JSON.stringify(F.orig[k]??null)):[];
function fieldHTML(t,f,v){const id='f_'+f.k;const L=`<label for="${id}">${esc(f.label)}</label>`;
 switch(f.type){
 case'date':return F.isNew?'':`<div class="fld"><span class="lbl">${esc(f.label)}</span><div class="ro">${v?esc(fmtDT(v)):'<span class="dim">--</span>'}</div></div>`;
 case'pk':return F.isNew?`<div class="fld">${L}<input id="${id}" data-f="${f.k}" value="${esc(v)}" autocapitalize="characters" required placeholder="For example M01M01"></div>`:`<div class="fld"><span class="lbl">${esc(f.label)}</span><div class="ro">${esc(v)}</div></div>`;
 case'text':return`<div class="fld">${L}<input id="${id}" data-f="${f.k}" value="${esc(v)}"${f.input?` type="${f.input}"`:''}></div>`;
 case'url':return`<div class="fld">${L}<div class="m2o"><input id="${id}" data-f="${f.k}" type="url" style="flex:1;min-width:0" value="${esc(v)}">${/^https:\/\//.test(S_(v))?`<a class="ico" href="${esc(v)}" target="_blank" rel="noopener" aria-label="Open ${esc(f.label)}">${ic('open',16)}</a>`:''}</div></div>`;
 case'textarea':return`<div class="fld wide">${L}<textarea id="${id}" data-f="${f.k}" rows="${S_(v).split('\n').length>4?8:4}">${esc(v)}</textarea></div>`;
 case'number':return`<div class="fld">${L}<input id="${id}" data-f="${f.k}" data-num="${f.int?'int':'1'}" type="number" step="${f.int?1:'any'}" inputmode="decimal" value="${esc(num(v))}"></div>`;
 case'bool':return`<div class="fld">${L}<select id="${id}" data-f="${f.k}" data-bool="1"><option value=""${v==null?' selected':''}>Not set</option><option value="1"${v===true?' selected':''}>Yes</option><option value="0"${v===false?' selected':''}>No</option></select></div>`;
 case'status':{const o=statusOpts(t);if(v&&!o.includes(v))o.push(v);return`<div class="fld">${L}<div class="stsel"><span class="pill p-${stColor(v)}"><i></i></span><select id="${id}" data-f="${f.k}">${o.map(x=>`<option value="${esc(x)}"${x===v?' selected':''}>${esc(stLabel(t,x))}</option>`).join('')}</select></div></div>`}
 case'select':{const o=f.opts.slice();if(v&&!o.includes(v))o.push(v);return`<div class="fld">${L}<select id="${id}" data-f="${f.k}"><option value=""${v?'':' selected'}>Not set</option>${o.map(x=>`<option value="${esc(x)}"${x===v?' selected':''}>${esc(cap(x))}</option>`).join('')}</select></div>`}
 case'tags':{const cur=tagsOf(v);const all=[...new Set(f.opts.concat(cur))];return`<div class="fld wide"><span class="lbl">${esc(f.label)}</span><div class="tags">${all.map(x=>`<button type="button" class="tag" data-tag="${f.k}" data-v="${esc(x)}" aria-pressed="${cur.includes(x)}">${esc(cap(x))}</button>`).join('')}</div></div>`}
 case'm2o':{const x=get(f.target,v);const lab=x?C[f.target].title(x):(v?S_(v)+' (missing)':'');return`<div class="fld"><span class="lbl">${esc(f.label)}</span><div class="m2o"><button type="button" class="btn m2ob" data-m2o="${f.k}">${lab?esc(lab):'<span class="dim">Choose…</span>'}</button>${x?`<a class="ico" href="#/c/${f.target}/${encodeURIComponent(x.id)}" aria-label="Open ${esc(lab)}">${ic('open',16)}</a>`:''}${v!=null&&v!==''?`<button type="button" class="ico" data-clr="${f.k}" aria-label="Clear ${esc(f.label)}">×</button>`:''}</div></div>`}
 }return''}
function relRows(t,r,rel){const id=S_(r.id);
 if(rel.kind==='o2m')return rows(rel.target).filter(c=>S_(c[rel.fk])===id).map(c=>({open:[rel.target,c.id],title:C[rel.target].title(c),st:c.status,tt:rel.target,date:c.date_created,un:`o2m|${rel.target}|${c.id}|${rel.fk}`}));
 if(rel.kind==='m2m')return rows(rel.junction).filter(j=>S_(j[rel.here])===id&&j[rel.there]!=null).map(j=>{const x=get(rel.target,j[rel.there]);return{open:x?[rel.target,x.id]:null,title:x?C[rel.target].title(x):S_(j[rel.there])+' (missing)',st:x&&x.status,tt:rel.target,j,un:`j|${rel.junction}|${j.id}`}});
 if(rel.kind==='m2a')return rows(rel.junction).filter(j=>S_(j[rel.here])===id).map(j=>{const x=C[j.collection]&&get(j.collection,j.item);return{open:x?[j.collection,x.id]:null,title:x?C[j.collection].title(x):(C[j.collection]?cap(C[j.collection].one):(j.collection||'?'))+' '+(j.item||'')+' (no longer exists)',kind:C[j.collection]?C[j.collection].label:j.collection,st:x&&x.status,tt:j.collection,un:`j|${rel.junction}|${j.id}`}});
 if(rel.kind==='m2arev')return rows(rel.junction).filter(j=>j.collection===t&&S_(j.item)===id).map(j=>{const x=get(rel.target,j[rel.here]);return{open:x?[rel.target,x.id]:null,title:x?C[rel.target].title(x):'Missing',st:x&&x.status,tt:rel.target,date:x&&x.date_created,un:`j|${rel.junction}|${j.id}`}});
 return[]}
function relHTML(t,r,rel,i){const list=relRows(t,r,rel);const tgt=rel.target||null;
 const canNew=rel.kind==='o2m'&&!(rel.max&&list.length>=rel.max);
 return`<section class="rel"><header><h3>${esc(rel.label)} <span class="cnt">${list.length}</span></h3><span class="sp"></span>${canNew?`<a class="btn sm" href="#/c/${rel.target}/new?${rel.fk}=${encodeURIComponent(r.id)}">New</a>`:''}${!(rel.max&&list.length>=rel.max)?`<button class="btn sm" data-link="${i}">Link</button>`:''}</header>
 ${list.length?`<ul class="rl">${list.map(x=>`<li>${x.open?`<a href="#/c/${x.open[0]}/${encodeURIComponent(x.open[1])}" class="rt">`:'<span class="rt">'}${x.kind?`<small>${esc(x.kind)}</small> `:''}${esc(x.title)}${x.open?'</a>':'</span>'}${x.st?pill(x.tt,x.st):''}${rel.extra&&x.j?rel.extra.map(e=>`<label class="jx"><span>${esc(e.label)}</span><input type="number" step="any" inputmode="decimal" value="${esc(num(x.j[e.k]))}" data-jx="${rel.junction}|${x.j.id}|${e.k}" aria-label="${esc(e.label)} for ${esc(x.title)}"></label>`).join(''):''}<button class="ico" data-unlink="${esc(x.un)}" aria-label="Remove link to ${esc(x.title)}" title="Remove link">×</button></li>`).join('')}</ul>`:'<p class="none">None linked.</p>'}</section>`}
function renderRec(t,id,q){
 if(!F||F.t!==t||S_(F.id)!==S_(id)||(F.isNew&&id!=='new'&&get(t,id)))startForm(t,id,q);
 const r=F.isNew?null:get(t,id);
 if(!F.isNew&&!r){V.innerHTML=pageHead(C[t].icon,C[t].label,'Not found')+`<p class="pad">This ${esc(C[t].one)} isn’t here. It may have been deleted. <a href="#/c/${t}">Back to ${esc(C[t].label)}</a></p>`;return}
 const title=F.isNew?'New '+C[t].one:C[t].title(r);const dk=dirtyKeys();
 const extra=`${!F.isNew?`<button class="btn warn" id="del">Delete</button>`:''}<button class="btn pri" id="save"${dk.length||F.isNew?'':' disabled'}>${F.isNew?'Create':'Save'}</button>`;
 let h=`<header class="ph"><button class="menu ico" data-menu="1" aria-label="Menu">${ic('menu',20)}</button><a class="ico back" href="#/c/${t}" aria-label="Back to ${esc(C[t].label)}">${ic('back',20)}</a><span class="pico ni-${C[t].icon}">${ic(C[t].icon,20)}</span><div class="pt"><small>${esc(C[t].label)}</small><h1>${esc(title)}</h1></div>${r&&r.status!=null?pill(t,r.status):''}<span class="sp"></span>${rbtn()}${extra}</header>`;
 h+=`<div class="rec"><form class="form" id="form" autocomplete="off">${C[t].fields.map(f=>fieldHTML(t,f,F.vals[f.k])).join('')}</form>`;
 if(t==='items'&&r){const c=itemCustomer(r);if(c)h+=`<p class="note pad0">Customer: <a href="#/c/contacts/${c.id}">${esc(nm(c))}</a>, from its movement and transaction.</p>`}
 if(F.isNew)h+=`<p class="note pad0">Create it first, then you can link other records to it.</p>`;
 else h+=`<div class="rels">${C[t].rel.map((rel,i)=>relHTML(t,r,rel,i)).join('')}</div><section class="rel hist"><header><h3>History</h3></header><div id="hist"><p class="none">Loading…</p></div></section>`;
 h+='</div>';V.innerHTML=h;
 if(!F.isNew)loadRecHist(t,r);
}
function setSaveBtn(){const b=document.getElementById('save');if(b&&!F.isNew)b.disabled=!dirtyKeys().length}
V.addEventListener('input',e=>{const el=e.target;
 if(el.id==='q'){const r=route();const s=lst(r.t,r.q);s.q=el.value;document.getElementById('tb').innerHTML=tbody(r.t,r.q);document.getElementById('cnt').textContent=countText(r.t,r.q);return}
 if(el.dataset.f&&F){let v=el.value;if(el.dataset.num)v=v===''?null:(el.dataset.num==='int'?parseInt(v,10):Number(v));else if(el.dataset.bool)v=v===''?null:v==='1';else if(v==='')v=null;
  if(typeof v==='number'&&isNaN(v))v=null;F.vals[el.dataset.f]=v;if(el.closest('.stsel')){const p=el.closest('.stsel').querySelector('.pill');p.className='pill p-'+stColor(v)}setSaveBtn()}
});
V.addEventListener('change',async e=>{const el=e.target;
 if(el.dataset.filt){const r=route();lst(r.t,r.q).f[el.dataset.filt]=el.value;renderList(r.t,r.q);return}
 if(el.dataset.jx){const[j,jid,k]=el.dataset.jx.split('|');const v=el.value===''?null:Number(el.value);try{await upd(j,realId(j,jid),{[k]:v});toast('Saved')}catch(err){toast(errText(err));el.value=num((get(j,jid)||{})[k])}}
});
V.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest('tr[data-open]')){e.target.closest('tr[data-open]').click()}});
V.addEventListener('submit',e=>{if(e.target.id==='form'){e.preventDefault();save()}});
V.addEventListener('click',async e=>{const el=e.target;
 if(el.closest('[data-menu]')){document.body.classList.add('navon');return}
 const rf=el.closest('[data-rf]');if(rf){if(LOADING)return;rf.classList.add('spin');loadAll();checkVersion();return}
 const tr=el.closest('tr[data-open]');if(tr){const r=route();go(`c/${r.t}/${encodeURIComponent(tr.dataset.open)}`);return}
 const so=el.closest('[data-sort]');if(so){const r=route();const s=lst(r.t,r.q);const i=+so.dataset.sort;s.sort=s.sort&&s.sort.c===i?{c:i,d:-s.sort.d}:{c:i,d:1};renderList(r.t,r.q);return}
 if(el.closest('#fbtn')){const r=route();const s=lst(r.t,r.q);s.show=!s.show;renderList(r.t,r.q);return}
 if(el.closest('[data-clearf]')){const r=route();lst(r.t,r.q).f={};renderList(r.t,r.q);return}
 if(!F)return;
 const tg=el.closest('[data-tag]');if(tg){const k=tg.dataset.tag;let cur=tagsOf(F.vals[k]).slice();const v=tg.dataset.v;cur=cur.includes(v)?cur.filter(x=>x!==v):cur.concat(v);F.vals[k]=cur.length?cur:(F.orig[k]==null?null:[]);tg.setAttribute('aria-pressed',cur.includes(v));setSaveBtn();return}
 const mo=el.closest('[data-m2o]');if(mo){const f=C[F.t].fields.find(x=>x.k===mo.dataset.m2o);let ex=null;if(f.unique){const used=new Set(rows(F.t).filter(x=>S_(x.id)!==S_(F.id)).map(x=>S_(x[f.k])));ex=x=>used.has(S_(x.id))}
  const v=await pick(f.target,{title:'Choose '+f.label.toLowerCase(),exclude:ex,cur:F.vals[f.k]});if(v!==undefined){F.vals[f.k]=v;render()}return}
 const cl=el.closest('[data-clr]');if(cl){F.vals[cl.dataset.clr]=null;render();return}
 if(el.closest('#save')){save();return}
 if(el.closest('#del')){delRec();return}
 const lk=el.closest('[data-link]');if(lk){link(+lk.dataset.link);return}
 const un=el.closest('[data-unlink]');if(un){unlink(un.dataset.unlink);return}
});
async function save(){if(!F)return;const t=F.t;const b=document.getElementById('save');
 try{
  if(F.isNew){const o={};for(const f of C[t].fields){if(f.type==='date')continue;const v=F.vals[f.k];if(v!==undefined&&v!==null&&v!=='')o[f.k]=v}
   if(C[t].pk==='text'&&!o.id){toast('Give it a code first.');return}
   if(t==='item_movements'&&o.item&&rows('item_movements').some(x=>S_(x.item)===S_(o.item))){toast('That item already has a movement.');return}
   if(b){b.disabled=true;b.textContent='Creating…'}
   const r=await ins(t,o);F=null;toast(cap(C[t].one)+' created');go(`c/${t}/${encodeURIComponent(r.id)}`)}
  else{const p={};for(const k of dirtyKeys())p[k]=F.vals[k];if(!Object.keys(p).length)return;if(b){b.disabled=true;b.textContent='Saving…'}
   const r=await upd(t,realId(t,F.id),p);startForm(t,r.id);toast('Saved');render()}
 }catch(err){toast(errText(err));if(b){b.disabled=false;b.textContent=F&&F.isNew?'Create':'Save'}}
}
async function delRec(){const t=F.t,r=get(t,F.id);if(!r)return;
 const links=[];for(const rel of C[t].rel){const n=relRows(t,r,rel).length;if(n)links.push(`${n} in ${rel.label.toLowerCase()}`)}
 if(!confirm(`Delete ${C[t].one} “${C[t].title(r)}”? This can’t be undone.${links.length?`\n\nIts links will be removed too: ${links.join(', ')}. The linked records stay.`:''}`))return;
 try{
  for(const rel of C[t].rel){if(rel.kind==='m2m'||rel.kind==='m2a'||rel.kind==='m2arev')for(const x of relRows(t,r,rel)){const[,j,jid]=x.un.split('|');await del(j,realId(j,jid))}}
  for(const[j,def]of Object.entries(JUNC)){if(def[1]===t&&!C[t].rel.some(rl=>rl.junction===j&&rl.here===def[0]))for(const x of rows(j).filter(x=>S_(x[def[0]])===S_(r.id)))await del(j,x.id);if(def[3]===t&&!C[t].rel.some(rl=>rl.junction===j&&rl.here===def[2]))for(const x of rows(j).filter(x=>S_(x[def[2]])===S_(r.id)))await del(j,x.id)}
  await del(t,r.id);
  for(const[ct,c]of Object.entries(C))for(const f of c.fields)if(f.type==='m2o'&&f.target===t)for(const x of rows(ct))if(S_(x[f.k])===S_(r.id))x[f.k]=null;
  F=null;toast(cap(C[t].one)+' deleted');go('c/'+t)
 }catch(err){toast(errText(err));loadAll()}
}
async function link(i){const t=F.t,r=get(t,F.id),rel=C[t].rel[i];
 try{
  if(rel.kind==='o2m'){const v=await pick(rel.target,{title:'Link '+C[rel.target].one,exclude:x=>S_(x[rel.fk])===S_(r.id),note:'Picking one moves it here if it was linked elsewhere.'});if(v==null)return;
   if(rel.max&&rows(rel.target).some(x=>S_(x[rel.fk])===S_(r.id))){toast('Only one can be linked.');return}
   await upd(rel.target,v,{[rel.fk]:r.id})}
  else if(rel.kind==='m2m'){const have=new Set(rows(rel.junction).filter(j=>S_(j[rel.here])===S_(r.id)).map(j=>S_(j[rel.there])));const v=await pick(rel.target,{title:'Link '+C[rel.target].one,exclude:x=>have.has(S_(x.id))});if(v==null)return;
   const o={[rel.here]:r.id,[rel.there]:v};if(rel.extra)for(const e of rel.extra)o[e.k]=1;await ins(rel.junction,o)}
  else if(rel.kind==='m2a'){const v=await pick(rel.allowed,{title:'Started by'});if(v==null)return;await ins(rel.junction,{[rel.here]:r.id,collection:v[0],item:S_(v[1])})}
  else if(rel.kind==='m2arev'){const have=new Set(relRows(t,r,rel).map(x=>x.open&&S_(x.open[1])));const v=await pick(rel.target,{title:'Link stock movement',exclude:x=>have.has(S_(x.id))});if(v==null)return;await ins(rel.junction,{[rel.here]:v,collection:t,item:S_(r.id)})}
  toast('Linked');render()
 }catch(err){toast(errText(err))}
}
const realId=(t,id)=>{const r=get(t,id);return r?r.id:id};
async function unlink(un){const p=un.split('|');
 try{if(p[0]==='o2m'){await upd(p[1],realId(p[1],p[2]),{[p[3]]:null})}else{if(!confirm('Remove this link? Both records stay.'))return;await del(p[1],realId(p[1],p[2]))}toast('Link removed');render()}catch(err){toast(errText(err))}
}

/* ---------- picker ---------- */
let PICK=null;
function pick(t,o={}){return new Promise(res=>{const multi=Array.isArray(t);PICK={ts:multi?t:[t],cur:multi?t[0]:t,multi,o,res,q:''};drawPick();MODAL.classList.add('on');setTimeout(()=>{const i=document.getElementById('pq');if(i)i.focus()},30)})}
function pickList(){const{cur,q,o}=PICK;let a=rows(cur).filter(x=>!(o.exclude&&o.exclude(x)));const w=q.toLowerCase().split(/\s+/).filter(Boolean);
 a=a.map(x=>({x,s:C[cur].title(x)+' '+C[cur].cols.map(c=>S_(c.v(x))).join(' ')})).filter(y=>w.every(z=>y.s.toLowerCase().includes(z)));
 a.sort((A,B)=>C[cur].title(A.x).localeCompare(C[cur].title(B.x),undefined,{numeric:true}));
 return a.slice(0,200).map(({x})=>`<button class="pi${S_(o.cur)===S_(x.id)?' cur':''}" data-pick="${esc(x.id)}"><span>${esc(C[cur].title(x))}</span>${x.status!=null?pill(cur,x.status):''}</button>`).join('')||'<p class="none">Nothing to choose.</p>'}
function drawPick(){const{ts,cur,multi,o}=PICK;MB.innerHTML=`<div class="mh"><h3>${esc(o.title||'Choose')}</h3><button class="ico" data-pclose="1" aria-label="Close">×</button></div>${multi?`<div class="seg">${ts.map(x=>`<button data-pt="${x}" aria-pressed="${x===cur}">${esc(C[x].label)}</button>`).join('')}</div>`:''}<input id="pq" type="search" placeholder="Search ${esc(C[cur].label.toLowerCase())}" value="${esc(PICK.q)}" aria-label="Search">${o.note?`<p class="note">${esc(o.note)}</p>`:''}<div class="plist" id="plist">${pickList()}</div>`}
function closePick(v){if(!PICK)return;const r=PICK.res;PICK=null;MODAL.classList.remove('on');MB.innerHTML='';r(v)}
MB.addEventListener('input',e=>{if(e.target.id==='pq'&&PICK){PICK.q=e.target.value;document.getElementById('plist').innerHTML=pickList()}});
MB.addEventListener('click',e=>{if(!PICK)return;if(e.target.closest('[data-pclose]')){closePick(undefined);return}
 const pt=e.target.closest('[data-pt]');if(pt){PICK.cur=pt.dataset.pt;PICK.q='';drawPick();return}
 const b=e.target.closest('[data-pick]');if(b){const x=rows(PICK.cur).find(y=>S_(y.id)===b.dataset.pick);closePick(PICK.multi?[PICK.cur,x.id]:x.id)}});
MODAL.addEventListener('click',e=>{if(e.target===MODAL)closePick(undefined)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(PICK)closePick(undefined);document.body.classList.remove('navon')}});

/* ---------- history ---------- */
const TLABEL={contacts_opportunities:'contact and insight',products_transactions:'product and transaction',item_movements_contacts:'item movement and contact',products_po:'product and purchase',products_bom_in:'BOM input',products_bom_out:'BOM output',bom_products_line:'BOM product line',stock_movements_initiator:'stock movement source'};
function fval(t,k,v){if(v==null||v==='')return'empty';const f=C[t]&&C[t].fields.find(x=>x.k===k);
 if(f&&f.type==='m2o'){const x=get(f.target,v);return x?C[f.target].title(x):S_(v)}
 if(f&&f.type==='status')return stLabel(t,v);if(f&&f.type==='bool')return v?'Yes':'No';if(f&&f.type==='tags')return tagsOf(v).join(', ')||'empty';
 if(f&&f.type==='date')return fmtDT(v);
 if(t==='stock_movements_initiator'&&k==='item')return S_(v);
 let s=typeof v==='object'?JSON.stringify(v):S_(v);return s.length>120?s.slice(0,120)+'…':s}
function flabel(t,k){const f=C[t]&&C[t].fields.find(x=>x.k===k);if(f)return f.label;const ex={multiple:'Quantity',item:'Record',collection:'Section',products_id:'Product',bom_id:'Bill of materials'};return ex[k]||cap(k.replace(/_/g,' '))}
function recTitle(t,snap){if(!C[t])return'';try{const live=get(t,snap&&snap.id);return C[t].title(live||snap||{})}catch(e){return''}}
function juncDesc(h){const d=JUNC[h.tbl];const s=h.snapshot||{};if(!d)return'';const a=d[1],b=d[3]==='*'?s.collection:d[3];const A=get(a,s[d[0]]),B=b&&C[b]?get(b,s[d[2]]):null;
 const an=A?C[a].title(A):S_(s[d[0]]||'?'),bn=B?C[b].title(B):S_(s[d[2]]||'?');return{an,bn,a:A?[a,A.id]:null,b:B?[b,B.id]:null}}
function histItem(h,withName){const t=h.tbl;const actor=esc(who(h.actor));const time=`<time title="${esc(fmtDT(h.at))}">${esc(new Date(h.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}))}</time>`;
 const lnk=(o,txt)=>o?`<a href="#/c/${o[0]}/${encodeURIComponent(o[1])}">${esc(txt)}</a>`:`<b>${esc(txt)}</b>`;
 if(JUNC[h.tbl]){const j=juncDesc(h);const verb=h.action==='create'?'linked':h.action==='delete'?'removed the link between':'changed the link between';
  const ch=h.action==='edit'?Object.entries(h.changes||{}).map(([k,[a,b]])=>`<li>${esc(flabel(t,k))}: ${esc(fval(t,k,a))} → ${esc(fval(t,k,b))}</li>`).join(''):'';
  return`<li class="hi"><div>${time}<span>${actor} ${verb} ${lnk(j.a,j.an)} and ${lnk(j.b,j.bn)}${t==='products_bom_in'?' (BOM input)':t==='products_bom_out'?' (BOM output)':''}</span></div>${ch?`<ul>${ch}</ul>`:''}</li>`}
 const c=C[t];const one=c?c.one:t;const ttl=recTitle(t,h.snapshot);const live=c&&get(t,h.row_id);
 const what=withName?` ${esc(one)} ${live?lnk([t,live.id],ttl):`<b>${esc(ttl)}</b>`}`:'';
 const verb=h.action==='create'?'created':h.action==='delete'?'deleted':'edited';
 const ch=h.action==='edit'?Object.entries(h.changes||{}).map(([k,[a,b]])=>`<li>${esc(flabel(t,k))}: ${esc(fval(t,k,a))} → ${esc(fval(t,k,b))}</li>`).join(''):'';
 return`<li class="hi"><div>${time}<span>${actor} ${verb}${what||' this'}</span></div>${ch?`<ul>${ch}</ul>`:''}</li>`}
function groupDays(list,withName){if(!list.length)return'<p class="none">No changes recorded yet. Changes made from now on show here.</p>';let out='',day='';
 for(const h of list){const d=new Date(h.at).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'});if(d!==day){if(day)out+='</ul>';out+=`<h4 class="hday">${esc(d)}</h4><ul class="hl">`;day=d}out+=histItem(h,withName)}return out+'</ul>'}
async function loadRecHist(t,r){const el=()=>document.getElementById('hist');const juncs=Object.entries(JUNC).filter(([j,d])=>d[1]===t||d[3]===t||(d[3]==='*'&&(t==='mo'||t==='po'))).map(([j])=>j);
 const{data,error}=await sb.from('ini_history').select('*').in('tbl',[t].concat(juncs)).order('at',{ascending:false}).limit(1000);
 const e=el();if(!e||!F||F.t!==t||S_(F.id)!==S_(r.id))return;if(error){e.innerHTML=`<p class="none">${esc(navigator.onLine?'Couldn’t load the history.':'History needs a connection.')}</p>`;return}
 const id=S_(r.id);const mine=(data||[]).filter(h=>{if(h.tbl===t)return S_(h.row_id)===id;const d=JUNC[h.tbl],s=h.snapshot||{};if(d[1]===t&&S_(s[d[0]])===id)return true;if(d[3]===t&&S_(s[d[2]])===id)return true;if(d[3]==='*'&&s.collection===t&&S_(s.item)===id)return true;return false});
 e.innerHTML=groupDays(mine,false)+`<p class="note">History starts on ${esc(fmtDate('2026-12-12'))}. Older Directus history wasn’t copied over.</p>`}
let AF='';
async function renderActivities(){V.innerHTML=pageHead('activities','VALENTINI','Activities')+`<div class="fwrap"><label class="fsel"><span>Section</span><select id="af"><option value="">Everything</option>${Object.keys(C).map(t=>`<option value="${t}"${AF===t?' selected':''}>${esc(C[t].label)}</option>`).join('')}</select></label></div><div class="acts-feed" id="feed"><p class="none">Loading…</p></div>`;
 document.getElementById('af').onchange=e=>{AF=e.target.value;renderActivities()};
 let qq=sb.from('ini_history').select('*').order('at',{ascending:false}).limit(400);if(AF){const js=Object.entries(JUNC).filter(([j,d])=>d[1]===AF||d[3]===AF).map(([j])=>j);qq=qq.in('tbl',[AF].concat(js))}
 const{data,error}=await qq;const f=document.getElementById('feed');if(!f)return;
 if(error){f.innerHTML=`<p class="none">${esc(navigator.onLine?'Couldn’t load activities: '+error.message:'Activities need a connection.')}</p>`;return}
 f.innerHTML=groupDays(data||[],true)+'<p class="note">Every create, edit, delete and link in these sections shows here, newest first. Older Directus history wasn’t copied over.</p>'}

/* ---------- visual views ---------- */
/* A view = a picture, spots on it that point at products, and the product's BOM tree. Pictures and spots live in the ini_views table, never in this repo.
   spot: p product code, x/y point on the picture (0 to 1), side l|r where the name sits, nx/ny place of the number on a phone when it differs. */
const views=()=>rows('ini_views').slice().sort((a,b)=>(a.sort||0)-(b.sort||0)||S_(a.id).localeCompare(S_(b.id)));
const vpic=v=>/^data:image\//.test(v.picture||'')?v.picture:'';
const bomIns=b=>rows('products_bom_in').filter(j=>S_(j.bom_id)===S_(b)&&j.products_id).sort((a,c)=>a.id-c.id);
/* a product can have several BOMs: the newest one counts, an archived one only when there is no other. Same rule as maker() in Atelier. */
function maker(pid){return rows('products_bom_out').filter(j=>S_(j.products_id)===S_(pid)).map(j=>get('bom',j.bom_id)).filter(Boolean).sort((a,b)=>(a.status==='archived')-(b.status==='archived')||(Date.parse(b.date_created)||0)-(Date.parse(a.date_created)||0)||S_(a.id).localeCompare(S_(b.id)))[0]||null}
function bomNode(pid,path){path=path||[];const b=path.includes(S_(pid))?null:maker(pid);return{p:S_(pid),b,kids:b?bomIns(b.id).map(j=>({q:j.multiple,n:bomNode(j.products_id,path.concat(S_(pid)))})):[]}}
const pname=pid=>(get('products',pid)||{}).name||S_(pid);
const pstock=pid=>{const p=get('products',pid);return p&&p.stock!=null?num(p.stock)+' in stock':''};
const plink=pid=>`#/c/products/${encodeURIComponent(pid)}`;
const bomChip=b=>`<a class="vbom" href="#/c/bom/${encodeURIComponent(b.id)}">${esc(bomTitle(b))}</a>`;
/* On a computer the names are the tree: lines run from the picture straight into the cards of the parts, and a part's own inputs sit next to it, on the outside.
   Every size is worked out here from the room there is, so nothing can overlap. When the room is too small it returns null and the list is shown instead. */
/* width of a text in the app's font, close enough to count its lines before it is drawn */
const TW=new Map();
const textW=(t,px)=>{const k=px+'|'+t,had=TW.get(k);if(had!==undefined)return had;let w=0;for(const c of S_(t))w+=/[iljtfrI.,:;'|()![\]\/ -]/.test(c)?.27:/[mwMW@%]/.test(c)?.88:/[A-Z&]/.test(c)?.67:/\d/.test(c)?.6:.56;if(TW.size>5000)TW.clear();TW.set(k,w*px*1.02);return w*px*1.02};
function textLines(t,room,px,max){let n=1,c=0;const sp=.27*px;for(const w of S_(t).split(/\s+/)){const l=textW(w,px);if(c&&c+sp+l>room){n++;c=0}else if(c)c+=sp;if(l>room){n+=Math.ceil(l/room)-1;c=l%room}else c+=l}return Math.min(n,max)}
const subT=(p,x)=>[p,pstock(p),x].filter(Boolean).join(' · ');
/* A BOM drawn once. When one BOM makes several products (anodizing), or the same product is used twice, its inputs stay with the one nearest to the picture
   and a line runs from the BOM's name to the others. Works on a copy of the tree made for the drawing. */
function shareBoms(root,side){const at=new Map();
 (function walk(n,sd,d){n.kids.forEach(k=>{const s=d?sd:side(k.n.p);if(k.n.kids.length){const id=S_(k.n.b.id);if(!at.has(id))at.set(id,[]);at.get(id).push({n:k.n,s,d:d+(s==='t'||s==='b'?99:0)})}walk(k.n,s,d+1)})})(root,'',0);
 const gone=new Set();for(const u of at.values()){const use=u.filter(x=>!gone.has(x.n));if(use.length<2)continue;const main=use.reduce((a,x)=>x.d<a.d?x:a);
  for(const x of use)if(x!==main){(function off(m){m.kids.forEach(k=>{gone.add(k.n);off(k.n)})})(x.n);if('lr'.includes(main.s)&&'lrt'.includes(x.s))x.n.like=main.n;else x.n.same=true;x.n.kids=[]}}}
/* It never goes past the bottom of the screen while there is another way: it gets wider first, with a sideways scroll, and only in a low window the text gets smaller. */
let FIT={};
function fitTree(root,spots,W,tall){
 const key=JSON.stringify([root,spots,W,tall,rows('products').map(p=>[p.id,p.name,p.stock]),rows('bom').map(b=>b.name),[...SH]]);if(FIT.key!==key)FIT={key,c:fitNew(root,spots,W,tall)};return FIT.c}
function fitNew(root,spots,W,tall){
 const sd=new Map(spots.map(s=>[S_(s.p),sideOf(s)]));if(root)shareBoms(root,p=>sd.get(p)||'r');
 for(const z of[1,.94,.88,.82,.76]){const c=pictureTree(root,spots,W/z,(tall-14)/z);if(c&&(c.T*z<=tall||z===.76))return scaled(c,z)}
 return null}
const sideOf=s=>s.side==='l'||s.side==='t'?s.side:s.side==='b'&&s.x<.5?'l':'r';
const scaled=(c,z)=>{c.z=z;c.w=c.W*z;c.mid=c.mx*z;if(z!==1)c.size+=`;transform:scale(${z});transform-origin:0 0`;return c};
const PW=176,CHAIN=12,subN=n=>subT(n.p)+(n.same?' · parts shown once':'');
/* under 118 px the name takes the whole width and the quantity goes to the last line */
const cardH=(n,q,w)=>Math.ceil(w<118?13+15*textLines(pname(n.p),w-22,12,5)+14*textLines(subN(n),w-16-qRoom(q),11,2):13+textLines(pname(n.p),w-22-qRoom(q),12,5)*15+14*textLines(subN(n),w-14,11,2));
/* the narrowest a BOM name can be on two lines */
const chip2=t=>{const a=S_(t).split(/\s+/);let m=textW(t,12);for(let i=1;i<a.length;i++)m=Math.min(m,Math.max(textW(a.slice(0,i).join(' '),12),textW(a.slice(i).join(' '),12)));return Math.max(50,Math.ceil(m*1.04+24))};
/* One part and everything that goes into it. Each BOM is a row: its name, then its inputs side by side, then the rows of the inputs' own BOMs further out.
   A chain of single inputs runs on in the same row when there is width. A row that is too wide goes on in a second row.
   u runs away from the picture, t runs away from the part's card; the caller turns them into left/right and up/down. */
function rowsTree(n,W,w,P){
 const GAP=12,out={cards:[],chips:[],segs:[]};
 /* inputs drawn on in the same row: part, BOM name, its inputs, theirs. With several inputs a small line along the outside joins them */
 const inK=m=>m.kids.slice().sort((a,b)=>rank(a.n)-rank(b.n)),cwOf=m=>chip2(bomTitle(m.b));
 const more=m=>!m.kids.length?0:CHAIN+cwOf(m)+(m.kids.length>1?GAP:CHAIN)+m.kids.reduce((q,k)=>q+w+more(k.n)+GAP,-GAP);
 const lvl=m=>m.kids.length?Math.max(...m.kids.map(k=>lvl(k.n)))+(m.kids.length>1?1:0):0,ext=m=>lvl(m)?6+5*lvl(m):0;
 const strip=(m,x,t,h)=>{if(!m.kids.length)return x;const y=t+h/2,cw=cwOf(m),one=m.kids.length===1;out.segs.push([x,y,x+CHAIN,y]);x+=CHAIN;out.chips.push({b:m.b,n:m,u:x,t:t+(h-41)/2,w:cw,h:41,strip:[t,h+ext(P.n||m)]});
  const mid=x+cw/2,yb=t+h+4+5*lvl(m);x+=cw;if(one){out.segs.push([x,y,x+CHAIN,y]);x+=CHAIN}else x+=GAP;let end=mid;
  inK(m).forEach((k,i)=>{if(i)x+=GAP;out.cards.push({k,u:x,t,w,h});if(!one){end=x+w/2;out.segs.push([end,t+h,end,yb])}x=strip(k.n,x+w,t,h)});
  if(!one)out.segs.push([mid,t+h/2+20.5,mid,yb],[mid,yb,end,yb]);return x};
 const stripH=m=>m.kids.length?Math.max(41,...m.kids.map(k=>Math.max(cardH(k.n,k.q,w),stripH(k.n)))):0;
 const rank=m=>m.s?-1:(function has(x){return x.like||x.kids.some(k=>has(k.n))})(m)?1:0;
 let hp=P.h,t=0,par=[];const pc=P.u+P.w/2;
 let tr=0,ex=0;if(!P.band&&n.kids.length&&P.u+P.w+more(n)<=W){hp=Math.max(hp,stripH(n));strip(n,P.u+P.w,0,hp);ex=ext(n);for(const c of out.chips)c.strip[1]=hp+ex}else if(n.kids.length)par=[{n,c:pc}];
 tr=hp;t=hp+ex;
 while(par.length){const gs=par.map(p=>({p,items:p.n.kids.slice().sort((a,b)=>rank(a.n)-rank(b.n)).map(k=>({k,w,ls:k.n.kids.length?k.n:null}))})),all=gs.flatMap(g=>g.items);
  const iw=i=>i.ls?w+more(i.ls):w,sum=a=>a.reduce((s,g)=>s+(g.length?g.reduce((q,i)=>q+iw(i)+GAP,-GAP)+14:0),-14);
  while(sum(gs.map(g=>g.items))>W&&all.some(i=>i.ls))all.filter(i=>i.ls).sort((a,b)=>iw(b)-iw(a))[0].ls=null;
  /* too wide still: inputs without a BOM move to rows of their own, next to the BOM's name */
  const near=[],rail=8;let nr=null;const over=()=>sum(gs.map(g=>g.items))>W;
  if(over()){const lead=rail*gs.length+4;while(over()){const g=gs.filter(g=>g.items.some(i=>!i.k.n.kids.length)).sort((a,b)=>b.items.length-a.items.length)[0];if(!g)return null;
    const x=g.items.length-1-g.items.slice().reverse().findIndex(i=>!i.k.n.kids.length),it=g.items.splice(x,1)[0];it.g=g;
    if(!nr||nr.w+GAP+w>W){nr={w:lead,items:[]};near.push(nr);if(lead+w>W)return null}it.u=nr.items.length?nr.w+GAP:lead;nr.w=it.u+w;nr.items.push(it)}}
  /* the names of the BOMs */
  const tws=gs.map(g=>textW(bomTitle(g.p.n.b),12)+24),one=tws.reduce((q,v)=>q+Math.min(v,230)+6,-6)<=W;let ch=26;for(const g of gs){const tw=tws[gs.indexOf(g)],max=one?230:w+6;g.cw=Math.min(tw,max);g.two=tw>max;if(g.two)ch=41}
  let b=-6;for(const g of gs){g.cu=Math.max(b+6,g.p.c-g.cw/2);b=g.cu+g.cw}let r=W;for(const g of gs.slice().reverse()){g.cu=Math.min(g.cu,r-g.cw);r=g.cu-6}
  const c0=t+6;for(const g of gs){const h=g.two?41:26,ct=c0+(ch-h)/2,m=g.cu+g.cw/2,pm=Math.min(Math.max(g.p.c,g.cu+6),g.cu+g.cw-6);out.chips.push({b:g.p.n.b,n:g.p.n,u:g.cu,t:ct,w:g.cw,h,two:g.two});out.segs.push([pm,tr,pm,ct]);g.m=m;g.cb=ct+h}
  t=c0+ch;const bus=i=>t+5+(i%2)*5;gs.forEach((g,i)=>{g.bus=bus(i);out.segs.push([g.m,g.cb,g.m,g.bus])});t+=5+(gs.length>1?5:0)+6;
  const link=(g,y0,a,m0)=>{if(!a.length)return;out.segs.push([Math.min(m0,...a),y0,Math.max(m0,...a),y0])};
  for(const row of near){const h=Math.max(...row.items.map(i=>cardH(i.k.n,i.k.q,w)));row.t=t;
   for(const i of row.items){out.cards.push({k:i.k,u:i.u,t,w,h})}
   for(const g of gs){const a=row.items.filter(i=>i.g===g).map(i=>i.u+w/2);if(!a.length)continue;const y=row===near[0]?g.bus:t-6;if(row!==near[0])g.deepRail=y;link(g,y,a,row===near[0]?g.m:3+rail*gs.indexOf(g));a.forEach(x=>out.segs.push([x,y,x,t]))}
   t+=h+12+(row===near[near.length-1]?5*(gs.length-1):0)}
  const far=gs.filter(g=>g.items.length);let x=-14;
  if(far.length){far.forEach(g=>{g.w=g.items.reduce((q,i)=>q+iw(i)+GAP,-GAP);g.u=Math.max(x+14,g.p.c-g.w/2);x=g.u+g.w});r=W;for(const g of far.slice().reverse()){g.u=Math.min(g.u,r-g.w);r=g.u-14}
   const h=Math.max(...far.flatMap(g=>g.items.map(i=>Math.max(cardH(i.k.n,i.k.q,w),i.ls?stripH(i.ls):0))));
   for(const g of far){let u=g.u;const a=[],i0=gs.indexOf(g),y=near.length?t-6-5*i0:g.bus;for(const i of g.items){i.u=u;out.cards.push({k:i.k,u,t,w,h});a.push(u+w/2);if(i.ls)strip(i.ls,u+w,t,h);u+=iw(i)+GAP}
    link(g,y,a,near.length?3+rail*i0:g.m);a.forEach(v=>out.segs.push([v,y,v,t]));if(near.length)g.deepRail=y}
   const ex=Math.max(0,...far.flatMap(g=>g.items.map(i=>i.ls?ext(i.ls):0)));for(const c of out.chips)if(c.strip&&c.strip[0]===t)c.strip[1]=h+ex;tr=t+h;t+=h+ex}else{t-=12;tr=t}
  gs.forEach((g,i)=>{if(g.deepRail){const u=3+rail*i;out.segs.push([u,g.bus,u,g.deepRail],[Math.min(u,g.m),g.bus,Math.max(u,g.m),g.bus])}});
  if(near.length&&gs.length>1)out.mix=1;
  par=far.flatMap(g=>g.items.filter(i=>i.k.n.kids.length&&!i.ls).map(i=>({n:i.k.n,c:i.u+w/2})))}
 out.hp=hp;out.h=t;out.w=w;return out}
/* the card width that keeps it lowest, wider cards winning when it's close */
function bestTree(n,W,P,max=136){let b=null;for(const w of[136,126,118,110,102,94,86,80,74]){if(w>max)continue;const c=rowsTree(n,W,w,P);if(!c)continue;c.score=c.h-w*.35+(c.mix?60:0)+80*c.cards.filter(k=>pname(k.k.n.p).split(/\s+/).some(v=>v.length<16&&textW(v,12)>k.w-22)).length;if(!b||c.score<b.score)b=c;if(!n.kids.length)break}return b}
/* What goes into one part, drawn outward from the picture: the BOM's name, a line, its inputs under each other, and theirs further out.
   Inputs without a BOM of their own share one short list. An input with a BOM has it beside its card, or under it when that saves width.
   trees(n) gives every size worth having, [{w,h,at,...}], so the caller can take the narrowest that fits the height. at = where its line comes in. */
const CW=156,LW=204,STEP=18,ROWG=16;
const lineH=(n,q)=>10+15*textLines(pname(n.p)+' '+subN(n),LW-24-qRoom(q),11.8,4);
const listRow=(r,t,h)=>`<a class="vpr" href="${plink(r.n.p)}" style="top:${t.toFixed(1)}px;height:${h}px"><em>${esc(pname(r.n.p))} <i>${subH(r.n,r.n.same?' · parts shown once':'')}</i></em>${qtyH(r.q,r.n.p)}</a>`;
/* The line from a card to its spot: faint at the card, full at the dot, which glows a little. Drawn in a box no bigger than the line, so moving and fading stay light. */
function spotSvg(d,dx,dy){let x=0,y=0;const P=[],f=n=>+n.toFixed(1);for(const[,c,v]of d.matchAll(/([MLHVC])([^A-Z]*)/g)){const n=v.trim().split(/[ ,]+/).map(Number);if(c==='H')P.push([x=n[0],y]);else if(c==='V')P.push([x,y=n[0]]);else for(let i=0;i<n.length;i+=2)P.push([x=n[i],y=n[i+1]])}
 const far=p=>Math.hypot(p[0]-dx,p[1]-dy),z=P[P.length-1],e=far(P[0])>far(z)?P[0]:z,X=P.map(p=>p[0]).concat(dx-28,dx+28),Y=P.map(p=>p[1]).concat(dy-28,dy+28),l=Math.floor(Math.min(...X)),t=Math.floor(Math.min(...Y)),w=Math.ceil(Math.max(...X))-l,h=Math.ceil(Math.max(...Y))-t,id=Math.round(dx*10)+'_'+Math.round(dy*10);
 const stops=a=>a.map(([o,v],i)=>`<stop offset="${o}" stop-color="#ebe7e0" stop-opacity="${v}"/>`).join('');
 return`<svg class="vln" style="left:${l}px;top:${t}px" width="${w}" height="${h}" viewBox="${l} ${t} ${w} ${h}" fill="none" aria-hidden="true"><defs><linearGradient id="vl${id}" gradientUnits="userSpaceOnUse" x1="${f(e[0])}" y1="${f(e[1])}" x2="${f(dx)}" y2="${f(dy)}">${stops([[0,.16],[.25,.27],[.5,.46],[.75,.71],[1,1]])}</linearGradient><radialGradient id="vg${id}" gradientUnits="userSpaceOnUse" cx="${f(dx)}" cy="${f(dy)}" r="27">${stops([[0,.3],[.3,.22],[.55,.09],[.8,.02],[1,0]])}</radialGradient></defs><circle class="g" cx="${f(dx)}" cy="${f(dy)}" r="27" fill="url(#vg${id})"/><path d="${d}" stroke="url(#vl${id})"/><circle class="o" cx="${f(dx)}" cy="${f(dy)}" r="7"/><circle class="i" cx="${f(dx)}" cy="${f(dy)}" r="3.4"/></svg>`}
/* Which tree a box or a line belongs to: one tree per card next to the picture. What a shared BOM takes in belongs to every tree that uses it, first the one it's drawn in. */
function treeTags(root,more=[]){const N=new Map(),C=new Map(),add=(M,n,g)=>{M.has(n)||M.set(n,new Set());M.get(n).add(g)},go=(n,g)=>{add(N,n,g);add(C,n,g);n.kids.forEach(k=>go(k.n,g))};
 (root?root.kids.map(k=>k.n):[]).concat(more).forEach(go);for(let i=0;i<3;i++)for(const[n,s]of[...N])if(n.like)for(const g of s){add(C,n.like,g);n.like.kids.forEach(k=>go(k.n,g))}
 const t=M=>n=>M.has(n)?` data-g="${[...M.get(n)].join(' ')}"`:'';return{n:t(N),c:t(C)}}
function trees(n){
 const move=(a,u,t)=>a.map(i=>i.k==='s'?{...i,p:i.p.map(([x,y])=>[x+u,y+t])}:{...i,u:i.u+u,t:i.t+t});
 const prune=a=>{a.sort((x,y)=>x.w-y.w||x.h-y.h);let m=1e9;return a.filter(x=>x.h<m-4&&(m=x.h,true))};
 const chipOf=m=>{const one=textW(bomTitle(m.b),12)+26,two=chip2(bomTitle(m.b));return one<=118?[one,26]:[Math.max(two,76),41]};
 const card=(k,t=0)=>({k:'c',n:k.n,q:k.q,u:0,t,w:CW,h:cardH(k.n,k.q,CW)});
 const input=k=>{const c=card(k);if(!k.n.kids.length)return[{w:CW,h:c.h,at:c.h/2,a:[c]}];const res=[];
  for(const s of stack(k.n)){const[cw,ch]=chipOf(k.n),x=CW+STEP;
   /* beside */
   {const y=s.at,top=Math.min(0,y-c.h/2,y-ch/2),one=s.ends.length===1,sx=x+cw+(one?STEP:STEP+14),h=Math.max(s.h,y+c.h/2,y+ch/2)-top;
    res.push({w:sx+s.w,h,at:y-top,a:[...move([c],0,y-c.h/2-top),{k:'b',n:k.n,u:x,t:y-ch/2-top,w:cw,h:ch},{k:'s',of:k.n,p:[[CW,y-top],[x,y-top]]},...joins(x+cw,y-top,sx,s.ends.map(e=>e-top)).map(j=>({...j,in:k.n})),...move(s.a,sx,-top)]})}
   /* under */
   {const w1=Math.min(textW(bomTitle(k.n.b),12)+24,CW+60),t1=c.h+8,t2=t1+26+12,sx=26;
    res.push({w:Math.max(CW,8+w1,sx+s.w),h:t2+s.h,at:c.h/2,a:[c,{k:'b',n:k.n,u:8,t:t1,w:w1,h:26,low:1},{k:'s',of:k.n,p:[[16,c.h],[16,t1]]},{k:'s',in:k.n,p:[[13,t1+26],[13,t2+s.ends[s.ends.length-1]]]},...s.ends.map(e=>({k:'s',in:k.n,p:[[13,t2+e],[sx,t2+e]]})),...move(s.a,sx,t2)]})}}
  return prune(res)};
 const joins=(x0,y,x1,ends)=>{if(ends.length===1)return[{k:'s',p:[[x0,y],[x1,ends[0]]]}];const b=x0+STEP,lo=Math.min(y,...ends),hi=Math.max(y,...ends);return[{k:'s',p:[[x0,y],[b,y]]},{k:'s',p:[[b,lo],[b,hi]]},...ends.map(e=>({k:'s',p:[[b,e],[x1,e]]}))]};
 /* the one with a point on the picture comes last, so that its line passes under the others */
 const stack=m=>{const small=m.kids.filter(k=>!k.n.kids.length&&!k.n.like&&!k.n.s),list=small.length>1?small:[],rest=m.kids.filter(k=>!list.includes(k)),has=x=>x.like||x.kids.some(k=>has(k.n));
  const it=rest.filter(k=>!k.n.s).sort((a,b)=>has(a.n)-has(b.n)||b.n.kids.length-a.n.kids.length).map(input);
  if(list.length){const hs=list.map(k=>lineH(k.n,k.q)),h=hs.reduce((a,b)=>a+b,0)+2;it.splice(it.filter(x=>x[0].a.length>1).length?it.length-(rest.some(k=>k.n.like)?1:0):0,0,[{w:LW,h,at:h/2,a:[{k:'l',of:m,u:0,t:0,w:LW,h,list,hs}]}])}
  rest.filter(k=>k.n.s).forEach(k=>it.push(input(k)));
  const caps=[...new Set(it.flat().map(x=>x.w))],res=[];
  for(const cap of caps){const pick=it.map(o=>o.filter(x=>x.w<=cap).sort((a,b)=>a.h-b.h)[0]);if(pick.some(x=>!x))continue;let t=0;const a=[],ends=[];for(const p of pick){a.push(...move(p.a,0,t));ends.push(t+p.at);t+=p.h+ROWG}
   res.push({w:Math.max(...pick.map(p=>p.w)),h:t-ROWG,ends,at:(ends[0]+ends[ends.length-1])/2,a})}
  return prune(res)};
 const[cw,ch]=chipOf(n);return prune(stack(n).map(s=>{const y=Math.max(ch/2,Math.min(s.at,s.h-ch/2)),sx=cw+STEP+14,top=Math.min(0,y-ch/2);return{w:sx+s.w,h:Math.max(s.h,y+ch/2)-top,top,chip:[cw,ch],sx,s,move,joins}}))}
/* Everything around the picture. The part at the top has its inputs in a row over the picture. The others have their card next to it, level with their spot, and what goes into them outside that.
   Nothing is placed by hand: it's all worked out from the BOMs and the height there is; the width follows. Returns null when the room is too small; then the list is shown. */
function pictureTree(root,spots,W0,tall){
 const kids=root?root.kids.slice():[],nodes=new Map();(function w(n){if(n){delete n.s;if(!nodes.has(n.p))nodes.set(n.p,n);n.kids.forEach(k=>w(k.n))}})(root);
 const sd={l:[],r:[]},e=62,INN=16,OUT=34,LINK=40;let tp=null;
 for(const s of spots){const i=kids.findIndex(k=>k.n.p===S_(s.p)),k=i>=0?kids.splice(i,1)[0]:null,in2=!k&&nodes.get(S_(s.p));if(in2&&in2!==root){in2.s=s;continue}
  const x={n:k?k.n:bomNode(s.p),q:k?k.q:undefined,out:!k&&root&&root.b&&!in2,s},side=sideOf(s);if(side==='t'&&!tp&&x.n.kids.length)tp=x;else sd[side==='l'?'l':'r'].push(x)}
 sd.l.sort((a,b)=>a.s.y-b.s.y);sd.r.sort((a,b)=>a.s.y-b.s.y);
 for(const k of kids.slice().sort((a,b)=>b.n.kids.length-a.n.kids.length)){const s=sd.l.length<=sd.r.length?'l':'r',x={n:k.n,q:k.q,cap:!sd[s].some(y=>!y.s)};sd[s].push(x)}
 const like=[...nodes.values()].some(n=>n.like),Y0=like?14:0,RAIL=like?26:0,FIN=root?root.b?122:84:10;
 const cardSize=(x,w)=>{x.w=w;x.h=Math.ceil(16+textLines(pname(x.n.p),w-24-(x.out?0:qRoom(x.q)+2),13,3)*16.5+15*textLines(subN(x.n),w-18,11,2)+(x.out?15:0));return x};
 /* the row at the top keeps its own width */
 let A=Y0,band=Y0;if(tp){cardSize(tp,Math.min(230,Math.max(150,textW(pname(tp.n.p),13)*1.05+28+qRoom(tp.q))));let t=null;for(const w of[136,126])if(!t||t.cards.some(c=>c.t>t.hp+80))t=rowsTree(tp.n,1e4,w,{u:5e3-tp.w/2,w:tp.w,h:tp.h,band:1});
  tp.t=t;const all=t.cards.concat(t.chips);tp.x0=Math.min(...all.map(c=>c.u))-5e3;tp.x1=Math.max(...all.map(c=>c.u+c.w))-5e3;band=Y0+t.h+14;A=Y0+t.h-Math.min(...t.cards.map(c=>c.t))+24}
 const room=(tall-FIN-band-4)/PR,pw=Math.min(760,room*Math.min(.97,.935+Math.max(0,tall-793)*.0003));if(pw<190)return null;const ph=pw*PR;
 /* the narrowest trees that fit the height */
 const need={};for(const k of['l','r']){const a=sd[k];a.forEach(x=>cardSize(x,PW));const inner=a.reduce((t,x)=>t+x.h+(x.cap?24:0)+INN,-INN),big=a.filter(x=>x.n.kids.length);big.forEach(x=>x.o=trees(x.n));
  const caps=[...new Set(big.flatMap(x=>x.o.map(o=>o.w)))].sort((p,q)=>p-q);let hit=0;
  for(const cap of caps){const h=big.reduce((t,x)=>{x.t=x.o.filter(o=>o.w<=cap).sort((p,q)=>p.h-q.h)[0];return t+(x.t?x.t.h:1e6)+OUT},-OUT);hit=h;if(h<=tall-A-4)break}
  need[k]={inner,h:Math.max(inner,hit),w:PW+(big.length?LINK+Math.max(...big.map(x=>x.t.w)):0),big}}
 const T=Math.ceil(Math.max(band+ph+FIN,A+need.l.h+4,A+need.r.h+4)),off=Math.max(band,(band+T-FIN-ph)/2);
 /* across: the picture in the middle when it all fits, otherwise as wide as each side needs */
 const hx=tp?(tp.s.x-.5)*pw:0,sl=Math.max(pw/2+e+need.l.w,tp?-(hx+tp.x0):0)+RAIL,sr=Math.max(pw/2+e+need.r.w,tp?hx+tp.x1:0)+RAIL;
 const W=Math.max(W0,sl+sr),mx=2*Math.max(sl,sr)<=W?W/2:sl+(W-sl-sr)/2,picX=mx-pw/2;
 const f=n=>+n.toFixed(1),box=(x,y,w,h)=>`left:${f(x)}px;top:${f(y)}px;width:${f(w)}px;height:${f(h)}px`;
 const svg=(c,b)=>`<svg class="${c}" width="${f(W)}" height="${T}" viewBox="0 0 ${f(W)} ${T}" fill="none" aria-hidden="true">${b}</svg>`;
 const card=(c,n,q,st,x)=>`<span class="${c}${q!==undefined&&qRoom(q)<30?' nq':''}" style="${st}"><em>${esc(pname(n.p))}</em>${qtyH(q,n.p)}<small>${subH(n,n.same?' · parts shown once':'')}</small>${x?`<small>${x}</small>`:''}</span>`;
 const spotL=(s,d)=>{const dx=picX+s.x*pw,dy=off+s.y*ph;return spotSvg(d(dx,dy),dx,dy)};
 const chipB=(b,st,two,g='')=>`<a class="vbom${two?' two':''}"${g} href="#/c/bom/${encodeURIComponent(b.id)}" title="${esc(bomTitle(b))}" style="${st}">${esc(bomTitle(b))}</a>`;
 const reach=(l,edge,y)=>(dx,dy)=>{const g=l?-1:1,pe=l?picX:picX+pw,a=pe+g*10,b=l?Math.max(edge,picX-e):Math.min(edge,picX+pw+e),m=(a+b)/2;return`M${f(dx+g*8)} ${f(dy)}H${f(a)}${Math.abs(dy-y)<1?'':`C${f(m)} ${f(dy)} ${f(m)} ${f(y)} ${f(b)} ${f(y)}`}H${f(edge)}`};
 const G=treeTags(root,sd.l.concat(sd.r,tp||[]).filter(x=>!root||!root.kids.some(k=>k.n===x.n)).map(x=>x.n));
 let out='',lines='';const items=[],it=(k,n,x,y,w,h,o)=>items.push({k,n,x,y,w,h,...o}),at=new Map(),chipAt=new Map(),ln=(p,g='')=>{lines+=`<path${g} d="M${p.map(([x,y])=>f(x)+' '+f(y)).join('L')}"/>`};
 for(const k of['l','r']){const l=k==='l',g=l?-1:1,edge=l?picX-e:picX+pw+e,a=sd[k],big=need[k].big,bot=T-4;
  /* the trees, each around the height of its spot; then the cards, each within the height of its own tree */
  let b=A-OUT;for(const x of big){const want=x.s?off+x.s.y*ph-x.t.s.at:0;x.top=Math.max(want,b+OUT);b=x.top+x.t.h}let u=bot+OUT;for(const x of big.slice().reverse()){x.top=Math.min(x.top,u-OUT-x.t.h);u=x.top}
  b=A-INN;for(const x of a){const c=x.cap?24:0,y=x.s?off+x.s.y*ph:0,half=x.h/2;x.y=Math.max(x.t?Math.min(Math.max(y,x.top+half),x.top+Math.max(half,x.t.h-half)):y,b+INN+c+half);b=x.y+half}
  u=bot+INN;for(const x of a.slice().reverse()){x.y=Math.min(x.y,u-INN-x.h/2);u=x.y-x.h/2-(x.cap?24:0)}
  for(const x of a){const cx=l?edge-x.w:edge;if(x.cap)out+=`<span class="vcap2" style="left:${f(cx)}px;top:${f(x.y-x.h/2-22)}px">Not visible from this side</span>`;
   it('p',x.n,cx,x.y-x.h/2,x.w,x.h);out+=`<a class="vp"${G.n(x.n)} href="${plink(x.n.p)}">${x.s?spotL(x.s,reach(l,edge,x.y)):''}${card('vk'+(x.s?' seen':'')+(x.out?' dash':''),x.n,x.out?undefined:x.q??null,box(cx,x.y-x.h/2,x.w,x.h),x.out?'not in the BOM':'')}</a>`;
   if(!x.t)continue;
   const o=x.t,[cw,ch]=o.chip,far=edge+g*PW,X=(v,w=0)=>l?far-LINK-v-w:far+LINK+v,y0=x.top,cy=Math.min(Math.max(x.y,y0+ch/2),y0+o.h-ch/2),m=far+g*LINK*.55;
   lines+=`<path${G.n(x.n)} d="M${f(far)} ${f(x.y)}${Math.abs(x.y-cy)<1?'':`H${f(m)}V${f(cy)}`}H${f(X(0))}"/>`;
   const all=[{k:'b',n:x.n,u:0,t:cy-y0-ch/2,w:cw,h:ch},...o.joins(cw,cy-y0,o.sx,o.s.ends.map(v=>v-o.top)),...o.move(o.s.a,o.sx,-o.top)];
   for(const i of all){if(i.k==='s'){ln(i.p.map(([p,q])=>[X(p),y0+q]),i.in?G.c(i.in):G.n(i.of||x.n));continue}const px=X(i.u,i.w),py=y0+i.t;it(i.k,i.n,px,py,i.w,i.h,i);
    if(i.k==='b'){chipAt.set(i.n,{x:px,y:py,w:i.w,h:i.h,low:i.low,l});out+=chipB(i.n.b,box(px,py,i.w,i.h),i.h>26,G.c(i.n))}
    else if(i.k==='l'){let t=0;out+=`<div class="vpl"${G.c(i.of)} style="${box(px,py,i.w,i.h)}">${i.list.map((r,j)=>{const h=i.hs[j],v=listRow(r,t,h);t+=h;return v}).join('')}</div>`}
    else{at.set(i.n,{x:px,y:py,w:i.w,h:i.h,l});const sp=i.n.s&&(sideOf(i.n.s)==='l')===l?i.n.s:null;
     out+=`<a class="vp"${G.n(i.n)} href="${plink(i.n.p)}">${sp?spotL(sp,reach(l,l?px+i.w:px,py+i.h-9)):''}${card('vk sm'+(sp?' seen':''),i.n,i.q,box(px,py,i.w,i.h))}</a>`}}}}
 if(tp){const y0=band-14,ty=y0-tp.t.hp,hX=picX+tp.s.x*pw,X=u=>hX+u-5e3;
  for(const[a,b,c,d]of tp.t.segs)ln([[X(a),y0-b],[X(c),y0-d]],G.n(tp.n));
  for(const c of tp.t.cards){it('c',c.k.n,X(c.u),y0-c.t-c.h,c.w,c.h);at.set(c.k.n,{x:X(c.u),y:y0-c.t-c.h,w:c.w,h:c.h,top:1});out+=`<a class="vp"${G.n(c.k.n)} href="${plink(c.k.n.p)}">${card('vk sm'+(c.w<118?' col':''),c.k.n,c.k.q,box(X(c.u),y0-c.t-c.h,c.w,c.h))}</a>`}
  for(const c of tp.t.chips)it('b',c.n,X(c.u),y0-c.t-c.h,c.w,c.h),out+=chipB(c.b,box(X(c.u),y0-c.t-c.h,c.w,c.h),c.two||c.strip,G.c(c.n));
  it('p',tp.n,hX-tp.w/2,ty,tp.w,tp.t.hp);out+=`<a class="vp"${G.n(tp.n)} href="${plink(tp.n.p)}">${spotL(tp.s,(dx,dy)=>`M${f(dx)} ${f(y0)}V${f(dy-8)}`)}${card('vk seen',tp.n,tp.out?undefined:tp.q??null,box(hX-tp.w/2,ty,tp.w,tp.t.hp))}</a>`}
 /* from a BOM that is drawn once to the other products it makes: along the outside, over the top when it goes to the row there or to the other side */
 const rail=l=>l?mx-sl+8:mx+sr-8;
 for(const[n,p]of at)if(n.like){const c=chipAt.get(n.like);if(!c)continue;const l=c.l,cm=c.x+c.w/2,my=c.y+c.h/2,far=p.top||p.l!==l,py=p.y+p.h/2,own=at.get(n.like),up=Math.min(c.y,own?own.y:c.y)-8;
  lines+=`<path${G.n(n)} d="${c.low?`M${f(l?c.x:c.x+c.w)} ${f(my)}`:`M${f(cm)} ${f(c.y)}V${f(up)}`}H${f(rail(l))}${far?`V4${p.top?`H${f(p.x+p.w/2)}V${f(p.y)}`:`H${f(rail(p.l))}`}`:''}${p.top?'':`V${f(py)}H${f(p.l?p.x:p.x+p.w)}`}"/>`}
 if(root){const cw=Math.max(170,textW(pname(root.p),15)*1.06+34),ty=Math.min(off+ph+30,T-FIN+30);it('root',root,mx-cw/2,ty,cw,50);out+=`<a class="vk fin" href="${plink(root.p)}" style="${box(mx-cw/2,ty,cw,50)}">${esc(pname(root.p))}<small>${rootSub(root.p)}</small></a>`;
  if(root.b){const bw=Math.min(pw+2*e-8,textW(bomTitle(root.b),12)+24);lines+=`<path d="M${f(mx)} ${f(ty+50)}v8"/>`;it('b',root,mx-bw/2,ty+58,bw,26);out+=`<a class="vbom" href="#/c/bom/${encodeURIComponent(root.b.id)}" style="${box(mx-bw/2,ty+58,bw,26)}">${esc(bomTitle(root.b))}</a>`}}
 return{T,W,mx,pw,items,py:off+ph/2,pic:box(picX,off,pw,ph),html:svg('vcn',lines)+out,size:`width:${f(W)}px;height:${T}px`}}
/* ---------- moving the cards by hand ---------- */
/* Unlock, drag, lock. What is saved (ini_views.layout) is where every card stands, measured from the middle of the picture, for a picture of one size:
   any screen shows that same arrangement, only bigger or smaller. {cur, prev}: cur = in use, prev = the last one before going back to automatic.
   A card that isn't in there yet, such as a part just added to a BOM, gets the nearest free place next to its BOM's name. */
let ARR=null,AT=0;
const keysOf=root=>{const m=new Map(),seen={};(function w(n){n.kids.forEach(k=>{let id=n.p+'/'+k.n.p;if(seen[id])id+='#'+(++seen[id]);else seen[id]=1;m.set(k.n,id);w(k.n)})})(root);return m};
/* the cards of the automatic layout, as a saved one */
function fromAuto(root,c){const key=keysOf(root),lists={},pos={};for(const i of c.items){const k=i.k==='b'?'b/'+i.n.p:i.k==='l'?'l/'+i.of.p:i.k==='root'?'root':key.get(i.n)||'out/'+i.n.p;
  if(i.k==='l')lists[k]=i.list.map(x=>x.n.p);pos[k]=[i.x+i.w/2-c.mx,i.y+i.h/2-c.py,i.w,i.h].map(v=>Math.round(v))}
 return{pw:c.pw,up:Math.round(c.py),down:Math.round(c.T-c.py),pos,lists}}
/* every box of the tree with its place */
function sceneOf(root,spots,L){
 const key=keysOf(root),box=new Map(),ph=L.pw*PR,late=[],B=[],free=new Set(spots.map(s=>S_(s.p))),used=new Set();
 const add=(k,o)=>{const p=L.pos[k];o.key=k;if(p){o.x=p[0];o.y=p[1];if(o.kind==='l')o.y-=(p[3]-o.h)/2;o.w=Math.max(o.w,p[2]);o.h=o.kind==='l'?o.h:o.kind==='b'&&o.w<=p[2]?p[3]:Math.max(o.h,p[3])}else late.push(o);box.set(k,o);B.push(o);return o};
 const chip=(m,from)=>{const t=bomTitle(m.b),one=textW(t,12)+26,p=L.pos['b/'+m.p],two=p?p[3]>26:one>118;return add('b/'+m.p,{kind:'b',n:m,w:two?Math.max(p?0:76,chip2(t)):one,h:two?41:26,from})};
 const cw=id=>L.pos[id]?L.pos[id][2]:CW;
 const spot=n=>{const s=spots.find(s=>S_(s.p)===n.p&&!used.has(s));if(s)used.add(s);return s};
 const big=(k,n,q,out,from)=>{const s=spot(n),top=s&&s.side==='t',w=top?Math.min(230,Math.max(150,textW(pname(n.p),13)*1.05+28+qRoom(q))):PW;return add(k,{kind:'p',n,q,out,s,from,w,h:Math.ceil(16+textLines(pname(n.p),w-24-(out?0:qRoom(q)+2),13,3)*16.5+15*textLines(subN(n),w-18,11,2)+(out?15:0))})};
 const R=add('root',{kind:'root',n:root,w:Math.max(170,textW(pname(root.p),15)*1.06+34),h:50});if(root.b)chip(root,R);
 (function kids(m,c,top){const inL=new Set((L.lists||{})['l/'+m.p]||[]);
  const ls=m===root?[]:m.kids.filter(k=>!k.n.kids.length&&!k.n.like&&inL.has(k.n.p)&&!free.has(k.n.p));
  if(ls.length){const hs=ls.map(k=>lineH(k.n,k.q));add('l/'+m.p,{kind:'l',list:ls,hs,w:LW,h:hs.reduce((a,b)=>a+b,0)+2,from:c})}
  for(const k of m.kids){if(ls.includes(k))continue;const id=key.get(k.n),o=m===root?big(id,k.n,k.q??null,false,null):add(id,{kind:'c',n:k.n,q:k.q,s:spot(k.n),w:cw(id),h:cardH(k.n,k.q,cw(id)),from:c});
   if(k.n.kids.length)kids(k.n,chip(k.n,o))}})(root,null);
 for(const s of spots)if(!used.has(s)){const n=bomNode(s.p);n.kids=[];big('out/'+n.p,n,undefined,true,null)}
 /* the new ones */
 const pic={x:0,y:0,w:L.pw*.86+30,h:ph},hit=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+12&&Math.abs(a.y-b.y)<(a.h+b.h)/2+12;
 for(const o of late){const f=o.from,g=f?(f.x<0?-1:1):o.s?(sideOf(o.s)==='l'?-1:1):1,x0=f?f.x+g*((f.w+o.w)/2+32):g*(L.pw/2+62+o.w/2),y0=f?f.y:o.s?(o.s.y-.5)*ph:0;let best=null;
  for(let dx=0;dx<=1600;dx+=16)for(const sx of dx?[g,-g]:[1])for(let dy=0;dy<=L.up+L.down;dy+=12)for(const sy of dy?[1,-1]:[1]){const c={x:x0+sx*dx,y:y0+sy*dy,w:o.w,h:o.h},d=dx+dy*1.3+(sx===-g&&dx?60:0);if(best&&d>=best.d)break;
   if(c.y-o.h/2<-L.up+4||c.y+o.h/2>L.down-4||hit(c,pic)||B.some(b=>b!==o&&b.x!==undefined&&hit(c,b)))continue;best={d,c}}
  o.x=best?best.c.x:x0;o.y=best?best.c.y:y0}
 return{B,box,key,root,L}}
/* what is saved of it */
const keepOf=S=>({pw:S.L.pw,up:S.L.up,down:S.L.down,pos:Object.fromEntries(S.B.map(o=>[o.key,[o.x,o.y,o.w,o.h].map(Math.round)])),lists:Object.fromEntries(S.B.filter(o=>o.kind==='l').map(o=>[o.key,o.list.map(k=>k.n.p)]))});
/* draws it: lines first, all worked out from where the boxes stand */
function drawScene(S,W0,tall,pad,fix){
 const{B,L}=S,pw=L.pw,ph=pw*PR,xs=B.flatMap(o=>[o.x-o.w/2,o.x+o.w/2]).concat(-pw/2,pw/2),lo=Math.min(...xs),hi=Math.max(...xs),anyLike=B.some(o=>o.n&&o.n.like),sl=26-lo+pad,sr=26+hi+pad;
 const T=L.up+L.down,z0=Math.min(1.6,tall/T),z=Math.abs(z0-1)<.02&&z0>=1?1:z0,W=fix?fix.W:Math.max(W0/z,sl+sr),mx=fix?fix.mx:2*Math.max(sl,sr)<=W?W/2:sl+(W-sl-sr)/2,my=L.up,f=n=>+n.toFixed(1);
 const P=o=>({l:mx+o.x-o.w/2,r:mx+o.x+o.w/2,t:my+o.y-o.h/2,b:my+o.y+o.h/2,x:mx+o.x,y:my+o.y}),box=o=>`left:${f(mx+o.x-o.w/2)}px;top:${f(my+o.y-o.h/2)}px;width:${f(o.w)}px;height:${f(o.h)}px`;
 const G=treeTags(S.root,B.filter(o=>o.out).map(o=>o.n)),svg=(c,b)=>`<svg class="${c}" width="${f(W)}" height="${T}" viewBox="0 0 ${f(W)} ${T}" fill="none" aria-hidden="true">${b}</svg>`;let lines='';const lineOf=(p,g='')=>{lines+=`<path${g} d="M${p.map(([x,y])=>f(x)+' '+f(y)).join('L')}"/>`},cl=(v,a,b)=>Math.min(Math.max(v,a),b);
 const join=(A,K,o)=>{const ln=p=>lineOf(p,K.kind==='l'?G.c(A.n):G.n(K.n));const a=P(A),k=P(K),over=k.b<=a.t-4,under=k.t>=a.b+4,g=o<0?-1:1;
  /* a row above or below: into the card from that side */
  if((over||under)&&S.row.has(K.key)){const y=over?a.t-Math.min(7,(a.t-k.b)/2):a.b+Math.min(7,(k.t-a.b)/2);return ln([[a.x,over?a.t:a.b],[a.x,y],[k.x,y],[k.x,over?k.b:k.t]])}
  if(k.l-a.r>=6||a.l-k.r>=6){const d=k.l-a.r>=6?1:-1,s=d>0?a.r:a.l,e=d>0?k.l:k.r,m=s+d*Math.min(18,Math.abs(e-s)/2);return ln([[s,a.y],[m,a.y],[m,k.y],[e,k.y]])}
  const e=g>0?k.l:k.r,bx=e-g*13,s=cl(bx,a.l+4,a.r-4);
  if(Math.abs(s-bx)<1)return ln([[s,under?a.b:a.t],[s,k.y],[e,k.y]]);
  const x=Math.max(a.l,k.l)<Math.min(a.r,k.r)?(Math.max(a.l,k.l)+Math.min(a.r,k.r))/2:a.x;ln([[x,under?a.b:a.t],[x,under?k.t:k.b]])};
 const toChip=(A,K)=>{const ln=p=>lineOf(p,G.n(K.n));const a=P(A),k=P(K);if(k.l-a.r>=4||a.l-k.r>=4){const d=k.l-a.r>=4?1:-1,s=d>0?a.r:a.l,e=d>0?k.l:k.r,m=(s+e)/2;return ln(Math.abs(a.y-k.y)<1?[[s,a.y],[e,k.y]]:[[s,a.y],[m,a.y],[m,k.y],[e,k.y]])}
  const g=A.x<0?-1:1,under=k.y>a.y,l=Math.max(a.l,k.l),r=Math.min(a.r,k.r),x=Math.abs(a.x-k.x)<40?(l+r)/2:g>0?Math.min(l+8,r):Math.max(r-8,l);ln([[x,under?a.b:a.t],[x,under?k.t:k.b]])};
 for(const o of B)if(o.from){if(o.kind==='b')toChip(o.from,o);else join(o.from,o,o.from.x)}
 /* from a BOM that is drawn once to the other products it makes: round the outside */
 for(const o of B)if(o.n&&o.n.like&&o.kind!=='b'){const C=S.box.get('b/'+o.n.like.p),own=S.box.get(S.key.get(o.n.like));if(!C||!own)continue;const c=P(C),w=P(own),k=P(o),l=C.x<0,rail=l=>l?mx+lo-18:mx+hi+18,top=S.row.has(o.key),far=top||(o.x<0)!==l,low=Math.min(c.r,w.r)-Math.max(c.l,w.l)>10;
  const p=low?[[l?c.l:c.r,c.y]]:[[c.x,c.t],[c.x,Math.min(c.t,w.t)-8]],y1=p[p.length-1][1];p.push([rail(l),y1]);
  if(far){p.push([rail(l),4]);if(top)p.push([k.x,4],[k.x,k.t]);else p.push([rail(o.x<0),4])}
  if(!top)p.push([rail(o.x<0),k.y],[o.x<0?k.l:k.r,k.y]);lineOf(p,G.n(o.n))}
 const dot=s=>{const o=s.o,a=P(o),dx=mx-pw/2+s.s.x*pw,dy=my-ph/2+s.s.y*ph;let d;const y=o.kind==='c'?a.b-9:a.y;
  if(a.l<dx+20&&a.r>dx-20){const x=cl(dx,a.l+12,a.r-12),up=a.y<dy;d=`M${f(x)} ${f(up?a.b:a.t)}${Math.abs(x-dx)<1?'':`L${f(dx)} ${f(up?Math.max(a.b,my-ph/2):Math.min(a.t,my+ph/2))}`}V${f(dy+(up?-8:8))}`}
  else{const l=a.r<dx,g=l?-1:1,e=l?a.r:a.l,pe=(l?mx-pw/2:mx+pw/2)+g*10,s0=g*(e-pe)>12?pe:dx+g*8,b=g*(e-pe)>12?(l?Math.max(e,pe-52):Math.min(e,pe+52)):e,m=(s0+b)/2;d=`M${f(dx+g*8)} ${f(dy)}H${f(s0)}${Math.abs(dy-y)<1?'':`C${f(m)} ${f(dy)} ${f(m)} ${f(y)} ${f(b)} ${f(y)}`}H${f(e)}`}
  return spotSvg(d,dx,dy)};
 const card=(c,n,q,st,x)=>`<span class="${c}${q!==undefined&&qRoom(q)<30?' nq':''}" style="${st}"><em>${esc(pname(n.p))}</em>${qtyH(q,n.p)}<small>${subH(n,n.same?' · parts shown once':'')}</small>${x?`<small>${x}</small>`:''}</span>`;
 const out=B.map(o=>{const k=` data-k="${esc(o.key)}"`+(o.kind==='b'?G.c(o.n):o.kind==='l'?G.c(o.from.n):G.n(o.n)),sp=o.s?dot({o,s:o.s}):'';
  if(o.kind==='b')return`<a class="vbom${o.h>26?' two':''}"${k} href="#/c/bom/${encodeURIComponent(o.n.b.id)}" title="${esc(bomTitle(o.n.b))}" style="${box(o)}">${esc(bomTitle(o.n.b))}</a>`;
  if(o.kind==='root')return`<a class="vk fin"${k} href="${plink(o.n.p)}" style="${box(o)}">${esc(pname(o.n.p))}<small>${rootSub(o.n.p)}</small></a>`;
  if(o.kind==='l'){let t=0;return`<div class="vpl"${k} style="${box(o)}">${o.list.map((r,j)=>{const v=listRow(r,t,o.hs[j]);t+=o.hs[j];return v}).join('')}</div>`}
  return`<a class="vp"${k} href="${plink(o.n.p)}">${sp}${card(o.kind==='p'?'vk'+(o.s?' seen':'')+(o.out?' dash':''):'vk sm'+(o.s?' seen':''),o.n,o.out?undefined:o.q??null,box(o),o.out?'not in the BOM':'')}</a>`}).join('');
 return scaled({T,W,mx,pw,pic:`left:${f(mx-pw/2)}px;top:${f(my-ph/2)}px;width:${f(pw)}px;height:${f(ph)}px`,html:svg('vcn',lines)+out,size:`width:${f(W)}px;height:${T}px`},z)}
/* a saved layout, ready to draw; the parts of the one at the top get their lines from below or above */
function readyScene(root,spots,L){const t=spots.find(s=>s.side==='t');shareBoms(root,p=>{const s=spots.find(s=>S_(s.p)===p);return s?sideOf(s):'r'});const S=sceneOf(root,spots,L);S.row=new Set();
 const k=t&&root.kids.find(k=>k.n.p===S_(t.p));if(k)k.n.kids.forEach(j=>S.row.add(S.key.get(j.n)).add('l/'+k.n.p));return S}
/* the automatic layout at the size a layout is saved in */
function autoL(v,spots){const root=bomNode(v.product),sd=new Map(spots.map(s=>[S_(s.p),sideOf(s)]));shareBoms(root,p=>sd.get(p)||'r');return fromAuto(root,pictureTree(root,spots,1,793))}
const spotsOf=v=>(Array.isArray(v.spots)?v.spots:[]).filter(s=>get('products',s.p));
const layOf=v=>{const l=v.layout&&typeof v.layout==='object'?v.layout:{};return{cur:l.cur&&l.cur.pos?l.cur:null,prev:l.prev&&l.prev.pos?l.prev:null}};
function arrange(v){const{cur,prev}=layOf(v),spots=spotsOf(v);ARR={id:v.id,auto:!cur,prev,moved:false,S:readyScene(bomNode(v.product),spots,cur||autoL(v,spots))};VH='';render()}
async function saveArr(){const a=ARR,v=a&&get('ini_views',a.id);if(!v||!a.dirty)return true;const cur=a.auto&&!a.moved?null:keepOf(a.S),layout=cur||a.prev?{cur,prev:a.prev}:null;a.dirty=false;
 const{error}=await busy(sb.from('ini_views').update({layout}).eq('id',a.id));if(error){a.dirty=true;toast('Not saved: '+error.message);return false}v.layout=layout;EDITS++;saveCache();return true}
async function lockArr(){if(ARR&&!ARR.busy){ARR.busy=true;const moved=ARR.any,ok=await saveArr();if(ARR)ARR.busy=false;if(!ok)return;ARR=null;VH='';render();if(moved)toast('Layout saved')}}
/* leaving the page saves and locks too */
function leaveArr(){saveArr();ARR=null}
/* automatic, or back to the last one by hand */
function swapArr(){const v=get('ini_views',ARR.id),spots=spotsOf(v),hand=!ARR.auto||ARR.moved;let L;if(hand){ARR.prev=keepOf(ARR.S);L=autoL(v,spots)}else L=ARR.prev;ARR.any=true;ARR.auto=hand;ARR.moved=false;ARR.dirty=true;ARR.S=readyScene(bomNode(v.product),spots,L);VH='';render()}
/* dragging: a card takes what goes into it along, Shift moves it alone. It lines up with its neighbours when it comes close */
function dragArr(e){const el=ARR&&!ARR.busy&&e.button===0&&e.target.closest('[data-k]');if(!el)return;e.preventDefault();const S=ARR.S,o=S.box.get(el.dataset.k),sc=V.querySelector('.vsc');if(!o)return;
 const set=new Set([o]);if(!e.shiftKey)for(let n=0;n!==set.size;){n=set.size;for(const b of S.B)if(b.from&&set.has(b.from))set.add(b)}
 const z=ARR.c.z,at=[...set].map(b=>[b,b.x,b.y]),x0=e.clientX+sc.scrollLeft,y0=e.clientY,rest=S.B.filter(b=>!set.has(b)),top=Math.min(...at.map(a=>a[2]-a[0].h/2)),bot=Math.max(...at.map(a=>a[2]+a[0].h/2)),L=S.L;let px=e.clientX,py=y0,raf=0,on=false;
 const step=()=>{raf=0;let dx=(px+sc.scrollLeft-x0)/z,dy=(py-y0)/z;if(!on&&Math.hypot(dx,dy)<4)return;on=true;const[,ox,oy]=at[0];
  const near=(v,a)=>a.map(w=>w-v).filter(d=>Math.abs(d)<5).sort((p,q)=>Math.abs(p)-Math.abs(q))[0]||0;
  dx+=near(ox+dx-o.w/2,rest.map(b=>b.x-b.w/2));dy+=near(oy+dy,rest.map(b=>b.y));dy=Math.min(Math.max(dy,-L.up+16-top),L.down-4-bot);
  for(const[b,bx,by]of at){b.x=bx+dx;b.y=by+dy}ARR.moved=ARR.dirty=ARR.any=true;paintArr()};
 const go=()=>{raf=raf||requestAnimationFrame(step)};
 const edge=setInterval(()=>{const r=sc.getBoundingClientRect(),d=px<r.left+50?-14:px>r.right-50?14:0;if(d&&on){sc.scrollLeft+=d;go()}},30);
 const mv=ev=>{px=ev.clientX;py=ev.clientY;go()},up=()=>{clearInterval(edge);window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);if(on){step();VH='';render();clearTimeout(AT);AT=setTimeout(()=>{if(ARR&&!ARR.busy)saveArr()},1500)}};
 window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up)}
/* while dragging the canvas keeps its width and its middle, so nothing jumps under the pointer */
function paintArr(){const c=drawScene(ARR.S,0,ARR.tall,0,ARR.c),h=V.querySelector('.vcv');if(!h)return;const t=document.createElement('template');t.innerHTML=c.html;[...h.children].forEach(x=>{if(!x.classList.contains('vbox'))x.remove()});h.append(t.content)}
V.addEventListener('pointerdown',dragArr);
V.addEventListener('dragstart',e=>{if(ARR)e.preventDefault()});
V.addEventListener('click',e=>{const b=e.target.closest('[data-arr]');if(b){const v=get('ini_views',route().t);if(b.dataset.arr==='swap')swapArr();else if(ARR)lockArr();else if(v)arrange(v);return}
 if(ARR&&e.target.closest('[data-k]')){e.preventDefault();e.stopPropagation()}},true);
/* Pointing at a card, or reaching it with the keyboard, keeps its tree and its line, and the rest steps back. Not while the cards are unlocked. */
let LT=0;
function light(g){clearTimeout(LT);const c=V.querySelector('.vcv');if(!c)return;c.classList.toggle('aside',g!=null);c.querySelectorAll('[data-g]').forEach(e=>e.classList.toggle('lit',g!=null&&e.dataset.g.split(' ').includes(g)))}
function lightAt(t){const e=!ARR&&t&&t.closest&&t.closest('.vcv>[data-g]');clearTimeout(LT);if(e)light(e.dataset.g.split(' ')[0]);else if(V.querySelector('.vcv.aside'))LT=setTimeout(light,90)}
V.addEventListener('pointerover',e=>{if(e.pointerType!=='touch')lightAt(e.target)});
V.addEventListener('pointerleave',()=>lightAt());
V.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))lightAt(e.target)});
V.addEventListener('focusout',()=>lightAt());
const PR=1540/1140; // height to width of the pictures
/* room kept beside a name for its quantity: one character needs less */
const qRoom=q=>q==null||num(q).length<2?22:30;
const needH=q=>`<b class="vq${q==null?' e':''}">× ${q==null?'–':esc(num(q))}</b>`;
const SHORT=' in stock, short for an order';
function stockH(p,low){const n=num(+(get('products',p)||{}).stock||0),red=SH.has(S_(p));return`<b class="vq have${red?' red':''}${low||n.length>2?' low':''}">${esc(n)}<span class="sro">${red?SHORT:' in stock'}</span></b>`}
const qtyH=(q,p)=>(q===undefined?'':needH(q))+stockH(p,q===undefined);
/* the line with the code: the stock written there is hidden while the number on the card says it */
const subH=(n,x)=>{const st=pstock(n.p);return esc(n.p)+(st?`<span class="ins"> · ${esc(st)}</span>`:'')+(x?esc(x):'')};
const rootSub=p=>{const red=SH.has(S_(p));return subH({p})+`<span class="have${red?' red':''}"> · ${esc(num(+(get('products',p)||{}).stock||0))}${red?SHORT:' in stock'}</span>`};
/* BOM = how many go into one suitcase, Stock = how many there are now. Remembered on this device. */
let NUM=localStorage.getItem('ini.viewnum')==='stock'?'stock':'bom';
const numH=`<div class="num" role="radiogroup" aria-label="Number on the cards"><button type="button" role="radio" data-num="bom">BOM</button><button type="button" role="radio" data-num="stock">Stock</button></div>`;
function showNum(k){if(k){NUM=k;localStorage.setItem('ini.viewnum',k)}V.classList.toggle('stk',NUM==='stock');V.querySelectorAll('[data-num]').forEach(b=>{const on=b.dataset.num===NUM;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1;if(k&&on)b.focus({preventScroll:true})})}
V.addEventListener('click',e=>{const b=e.target.closest('[data-num]');if(b)showNum(b.dataset.num)});
V.addEventListener('keydown',e=>{if(e.target.closest('[data-num]')&&/^Arrow/.test(e.key)){e.preventDefault();showNum(/Left|Up/.test(e.key)?'bom':'stock')}});
/* What the open manufacturing orders are short of: the same count as plan() in Atelier, keep the two alike.
   Orders in progress or with a problem take stock first, then the oldest; an order that can't be made takes nothing. */
let SH=new Set();
const MO_OPEN=['ready','waiting_parts','waiting_purchase','blocked','in_progress','problem'];
function shorts(){const have={},out=new Set(),first=m=>m.status==='in_progress'||m.status==='problem',ts=m=>Date.parse(m.date_created)||0;rows('products').forEach(p=>have[p.id]=+p.stock||0);
 for(const m of rows('mo').filter(m=>MO_OPEN.includes(m.status)).sort((a,b)=>first(b)-first(a)||ts(a)-ts(b))){const need={};rows('products_bom_in').filter(r=>r.bom_id===m.bom&&r.products_id).forEach(r=>need[r.products_id]=(need[r.products_id]||0)+(+m.finished||0)*(+r.multiple||1));
  const miss=Object.keys(need).filter(p=>need[p]>(have[p]||0)+1e-9);miss.forEach(p=>out.add(S_(p)));if(first(m)||!miss.length)for(const p in need)have[p]=(have[p]||0)-Math.min(need[p],Math.max(0,have[p]||0))}
 return out}
function rowH(pid,cls,nums,tail){const i=nums.get(pid);return`<a class="vr ${cls}" href="${plink(pid)}">${i?`<i class="vnum">${i}</i>`:''}<span>${esc(pname(pid))}<small>${subH({p:pid})}</small></span>${tail||stockH(pid)}</a>`}
/* a BOM already drawn out higher in the list shows its name only */
function listH(n,nums,done=new Set()){return n.kids.length?`<ul>${n.kids.map(k=>{const b=k.n.kids.length&&k.n.b,was=b&&done.has(S_(b.id));if(b)done.add(S_(b.id));return`<li>${rowH(k.n.p,nums.has(k.n.p)?'seen':n.b&&!k.n.b?'raw':'',nums,qtyH(k.q,k.n.p))}${b?`<div class="vrb">${bomChip(b)}${was?'<small>shown above</small>':''}</div>`:''}${was?'':listH(k.n,nums,done)}</li>`}).join('')}</ul>`:''}
const LOCK=o=>`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 ${o?'7.8-1.2':'8 0v4'}"/></svg>`;
function renderView(id){const v=get('ini_views',id);SH=shorts();
 const on=!!ARR&&ARR.id===id,hand=on&&(!ARR.auto||ARR.moved);
 const head=(t,c,sw)=>`<header class="ph vph"><button class="menu ico" data-menu="1" aria-label="Menu">${ic('menu',20)}</button><div class="pt"><h1>${esc(t)}</h1></div><span class="sp"></span>${c&&on?`<span class="varr">Drag a card and its parts follow. Hold Shift to move it alone.</span>${hand||ARR.prev?`<button class="btn sm" data-arr="swap">${hand?'Automatic layout':'My layout'}</button>`:''}`:''}${sw?numH:''}${!c?'':`<button class="btn sm${on?' pri':''}" data-arr="lock">${LOCK(!on)}${on?'Lock':'Unlock'}</button>`}${rbtn()}</header>`;
 if(!v){V.innerHTML=head(id||'')+`<p class="none">${LOADING||!AUTHED?'Loading…':'This view isn’t here anymore.'}</p>`;return}
 const root=v.product&&get('products',v.product)?bomNode(v.product):null;
 const spots=(Array.isArray(v.spots)?v.spots:[]).filter(s=>get('products',s.p));
 const order=[];(function walk(n){if(!n)return;order.push(n.p);n.kids.forEach(k=>walk(k.n))})(root);
 const at=s=>{const i=order.indexOf(S_(s.p));return i<0?1e6:i};
 const nums=new Map();spots.slice().sort((a,b)=>at(a)-at(b)).forEach(s=>{if(!nums.has(S_(s.p)))nums.set(S_(s.p),nums.size+1)});
 const extra=[...nums.keys()].filter(p=>!order.includes(p));
 const pc=n=>(+n*100).toFixed(2)+'%';
 const room=(V.clientWidth||(window.innerWidth>900?window.innerWidth-260:window.innerWidth))-36;
 const img=`<img src="${esc(vpic(v))}" alt="${esc(root?pname(root.p):v.name||'')}">`,tall=window.innerHeight-93,wide=vpic(v)&&window.innerWidth>1180,lay=root&&layOf(v).cur;if(on&&!wide)leaveArr();
 const c=!wide?null:on?drawScene(ARR.S,room,tall-12,700):lay?drawScene(readyScene(bomNode(v.product),spots,lay),room,tall-12,0):fitTree(root?bomNode(v.product):root,spots,room,tall);if(on&&c)Object.assign(ARR,{c,tall:tall-12});V.classList.toggle('mid',!!c);V.classList.toggle('arr',on&&wide);
 const html=head(v.name||v.id,root&&c,root)+(c?`<div class="vmid"><div class="vsc"><div class="vin" style="width:${Math.round(c.w)}px;height:${Math.ceil(c.T*c.z)}px"><div class="vcv" style="${c.size}"><div class="vbox" style="${c.pic}">${img}</div>${c.html}</div></div></div></div>`
  :`<div class="vstage"><div class="vbox">${vpic(v)?img:''}${spots.map(s=>`<a class="vnum" href="${plink(s.p)}" aria-label="${esc(pname(s.p))}" style="left:${pc(s.nx==null?s.x:s.nx)};top:${pc(s.ny==null?s.y:s.ny)}">${nums.get(S_(s.p))}</a>`).join('')}</div></div>`
  +`<div class="vlist">${root?rowH(root.p,'fin',new Map())+(root.b?`<div class="vrb">${bomChip(root.b)}</div>`:'')+listH(root,nums):''}${extra.length?`${root?'<p class="vcap">In the picture, not in the BOM</p>':''}${extra.map(p=>rowH(p,'dash',nums)).join('')}`:''}</div>`);
 /* redraw only when something changed, and keep the picture and the scroll where they are */
 const old=V.querySelector('.vbox img');if(old&&VH===html){const b=V.querySelector('.rnd.spin');if(b)b.classList.remove('spin');return}
 const y=window.scrollY,o0=V.querySelector('.vsc'),shift=o0&&o0.dataset.v===S_(v.id)?o0.scrollLeft-(+o0.dataset.mid||0):0;V.innerHTML=VH=html;showNum();
 if(c){const t=V.querySelector('.vph').offsetHeight;if(t)V.querySelector('.vmid').style.minHeight=`calc(100dvh - ${t+24}px)`}
 const sc=V.querySelector('.vsc');if(sc){const mid=Math.max(0,c.mid-(sc.clientWidth||room)/2);sc.dataset.v=v.id;sc.dataset.mid=mid;sc.scrollLeft=mid+shift;
  /* an ordinary mouse wheel moves it sideways when the page itself has nothing to scroll */
  sc.addEventListener('wheel',e=>{if(e.ctrlKey||e.shiftKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY)||document.documentElement.scrollHeight>window.innerHeight+20||sc.scrollWidth<=sc.clientWidth)return;sc.scrollLeft+=e.deltaY*(e.deltaMode?24:1);e.preventDefault()},{passive:false})}
 const im=V.querySelector('.vbox img');if(old&&im&&old.getAttribute('src')===im.getAttribute('src')){im.replaceWith(old);window.scrollTo(0,y)}}
let VH='';
/* while a view is open, re-read the products, BOMs and spots every minute, as Atelier does; a picture is downloaded again only when its tag changed */
async function loadView(){if(LOADING||!AUTHED||document.visibilityState!=='visible'||route().kind!=='v'||ARR)return;
 const ts=['products','bom','products_bom_in','products_bom_out','mo'],n=EDITS;let res,vs;
 try{res=await Promise.all([sb.from('ini_views').select('id,name,product,spots,sort,picture_tag,layout')].concat(ts.map(t=>sb.from(t).select('*').range(0,9999))));vs=res[0].data;
  const old=vs&&vs.filter(v=>{const o=get('ini_views',v.id);if(o&&o.picture_tag===v.picture_tag){v.picture=o.picture;return false}return true});
  if(old&&old.length){const p=await sb.from('ini_views').select('id,picture').in('id',old.map(v=>v.id));if(p.error||!p.data)return;for(const v of old)v.picture=(p.data.find(x=>S_(x.id)===S_(v.id))||{}).picture}}catch(e){return}
 if(LOADING||ARR||n!==EDITS||res.some(r=>r.error||!r.data))return;
 DB.ini_views=vs;reindex('ini_views');ts.forEach((t,i)=>{DB[t]=res[i+1].data;reindex(t)});saveCache();if(route().kind==='v')render()}
setInterval(loadView,60000);
let RZ;window.addEventListener('resize',()=>{clearTimeout(RZ);RZ=setTimeout(()=>{if(AUTHED&&route().kind==='v')render()},120)});

/* ---------- render ---------- */
function render(){if(!AUTHED&&!USER)return;if(ARR&&(route().kind!=='v'||route().t!==ARR.id))leaveArr();drawNav();if(route().kind!=='v'||NOACCESS)V.classList.remove('mid');
 if(NOACCESS){V.innerHTML=pageHead('items','INI','Access refused')+`<p class="pad">Ask your admin for access.<br><span style="opacity:.7">Signed in as ${esc(EMAIL)}</span></p><p class="pad"><button class="btn" id="so2">Sign out</button></p>`;document.getElementById('so2').onclick=signOut;return}
 const r=route();
 if(r.kind==='activities'){renderActivities();return}
 if(r.kind==='v'){renderView(r.t);return}
 if(r.kind==='c'&&C[r.t]){if(r.id)renderRec(r.t,r.id,r.q);else renderList(r.t,r.q);return}
 go('c/items')}

/* ---------- new versions ---------- */
/* An app left open on a phone keeps running the version it was opened with. So on coming back, on Refresh and every half hour, ask which version is live and reload once when it's another one.
   Never while something is being edited, chosen, typed or saved: then it waits. The same version is tried once in ten minutes, so it can't loop. */
let NEWV=document.documentElement.dataset.v===INIV?null:document.documentElement.dataset.v||'0',VCHECK=0;
const calm=()=>!WRITES&&!ARR&&!PICK&&!(F&&(F.isNew||dirtyKeys().length))&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'');
const reloadPage=()=>location.reload();
function tryReload(){if(!NEWV||!calm())return;
 try{const u=JSON.parse(localStorage.getItem('ini.up')||'null');if(u&&u.v===NEWV&&Date.now()-u.at<600000)return;localStorage.setItem('ini.up',JSON.stringify({v:NEWV,at:Date.now()}));if(!localStorage.getItem('ini.up'))return}catch(e){return}
 reloadPage()}
async function checkVersion(){if(!navigator.onLine||Date.now()-VCHECK<5000)return;VCHECK=Date.now();
 try{const r=await fetch('index.html',{cache:'no-store'});if(!r.ok)return;const m=(await r.text()).match(/<html[^>]* data-v="(\d+)"/);if(m){NEWV=m[1]===INIV?null:m[1];tryReload()}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkVersion()});
window.addEventListener('pageshow',e=>{if(e.persisted)checkVersion()});
setTimeout(checkVersion,8000);setInterval(checkVersion,1800000);setInterval(tryReload,5000);

/* ---------- toast ---------- */
let TT;function toast(m){const e=document.getElementById('toast');e.textContent=m;e.classList.add('on');clearTimeout(TT);TT=setTimeout(()=>e.classList.remove('on'),2600)}

/* ---------- sign-in ---------- */
let LMAIL=localStorage.getItem('ini.email')||localStorage.getItem('tasks.email')||'';
function showLogin(msg){V.classList.remove('mid');document.body.classList.add('out');
 V.innerHTML=`<div class="login"><div class="lbrand"><span class="logo">${LOGO}</span></div><p class="note">You stay signed in on this device after that.</p><form id="lf1" method="post" action="#"><div class="fld"><label for="lemail">Email</label><input id="lemail" name="email" type="email" autocomplete="username" autocapitalize="none" required value="${esc(LMAIL)}"></div><div class="fld"><label for="lpass">Password</label><input id="lpass" name="password" type="password" autocomplete="current-password" required></div><button class="btn pri" style="width:100%">Sign in</button></form><p class="lerr" id="lerr" role="alert">${esc(msg||'')}</p></div>`}
const lerr=m=>{const e=document.getElementById('lerr');if(e)e.textContent=m};
V.addEventListener('submit',async e=>{if(e.target.id!=='lf1')return;e.preventDefault();
 const m=document.getElementById('lemail').value.trim(),pw=document.getElementById('lpass').value;if(!m||!pw)return;
 LMAIL=m;localStorage.setItem('ini.email',m);lerr('');const b=e.target.querySelector('button');b.disabled=true;b.textContent='Signing in…';
 const{data,error}=await sb.auth.signInWithPassword({email:m,password:pw});
 if(error){b.disabled=false;b.textContent='Sign in';lerr(/invalid/i.test(error.message)?'Wrong email or password.':/rate|too many/i.test(error.message)?'Too many tries. Wait a few minutes.':!navigator.onLine?'You’re offline. Connect to sign in.':error.message);return}
 if(data&&data.session)signedIn(data.session)});
function signedIn(s){const id=s.user.id;if(USER!==id){USER=id;loadCache(id);localStorage.setItem('ini.lastUser',id)}EMAIL=s.user.email||EMAIL;
 if(AUTHED&&!document.body.classList.contains('out'))return;AUTHED=true;document.body.classList.remove('out');render();loadAll()}
async function signOut(){if(!confirm('Sign out of INI on this device?'))return;try{await sb.auth.signOut({scope:'local'})}catch(e){}
 localStorage.removeItem('ini.cache.'+USER);localStorage.removeItem('ini.lastUser');USER=null;AUTHED=false;DB={};IDX={};F=null;showLogin()}
document.getElementById('signout').addEventListener('click',signOut);
document.getElementById('refresh').addEventListener('click',()=>{loadAll();checkVersion()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible'||!AUTHED)return;if(Date.now()-LOADED>60000&&!dirtyKeys().length)loadAll();else loadView()});
window.addEventListener('online',()=>{if(AUTHED)loadAll()});
async function boot(){
 const last=localStorage.getItem('ini.lastUser');
 if(last){USER=last;if(loadCache(last)){document.body.classList.remove('out');AUTHED=false;render()}}
 let session=null,failed=false;
 try{const{data,error}=await sb.auth.getSession();if(error)failed=true;session=data&&data.session}catch(e){failed=true}
 if(session)signedIn(session);
 else if(last&&(failed||!navigator.onLine)){status('Offline. Showing what was saved on this device.',true)}
 else{USER=null;showLogin()}
 sb.auth.onAuthStateChange((ev,s)=>{if(ev==='SIGNED_OUT'){AUTHED=false;USER=null;showLogin()}else if(s&&(ev==='SIGNED_IN'||ev==='TOKEN_REFRESHED')&&(!AUTHED||USER!==s.user.id))setTimeout(()=>signedIn(s),0)});
}
document.getElementById('brandlogo').innerHTML=LOGO;
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
boot();tryReload();
