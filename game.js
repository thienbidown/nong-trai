const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s);
const cv=$('#c'), g=cv.getContext('2d');
const img=n=>{const i=new Image;i.src=`assets/${n}.png`;return i};
const CATS=['meo_den_spritesheet_32','meo_den_trang_spritesheet_32','meo_tam_the_spritesheet_32','meo_trang'];
const NAMES=['Mèo đen, đất cờ đỏ','Mèo đen trắng, đất cờ xanh','Mèo tam thể, đất cờ vàng','Mèo trắng, đất cờ tím'];
const IM={lake:img('map_ho_guom'),street:img('map_pho'),trees:img('cay_pho'),ufo:img('meo_ufo_xanhla_64x144'),soil:img('ruong'),wet:img('ruong_uot'),splash:img('nuoc'),crop:img('cay'),cats:CATS.map(img)};
const SEEDS=[{n:'xà lách',buy:2,time:60,get:[1,1],sell:5},{n:'dưa chuột',buy:5,time:180,get:[2,3],sell:7},{n:'cà chua',buy:10,time:300,get:[2,3],sell:15}];
const FARM=[[488,380],[1332,380],[488,1010],[1332,1010]], START=[[700,620],[1540,620],[700,1240],[1540,1240]], SHOP=[1120,865];
// vùng đi được: viền cỏ thật của từng đảo (dò từ ảnh bản đồ), lối giữa hai lan can cầu và bệ đá ở đầu cầu
const DAO=[[[615,301],[571,311],[550,321],[543,331],[504,341],[490,351],[481,361],[474,371],[468,381],[459,391],[451,401],[443,411],[437,421],[434,431],[432,441],[432,451],[432,461],[433,471],[435,481],[435,491],[434,501],[435,511],[437,521],[437,531],[438,541],[440,551],[442,561],[446,571],[450,581],[458,591],[468,601],[479,611],[487,621],[495,631],[504,641],[516,651],[538,661],[595,671],[652,677],[645,677],[737,671],[841,661],[865,651],[864,641],[864,631],[865,621],[932,611],[943,601],[948,591],[950,581],[950,571],[952,561],[952,551],[955,541],[955,531],[955,521],[959,511],[960,501],[960,491],[960,481],[962,471],[963,461],[961,451],[961,441],[957,431],[956,421],[951,411],[950,401],[946,391],[943,381],[939,371],[932,361],[922,351],[894,341],[868,331],[842,321],[802,311],[626,301]],[[1569,299],[1471,309],[1398,319],[1372,329],[1355,339],[1335,349],[1314,359],[1300,369],[1293,379],[1288,389],[1285,399],[1284,409],[1282,419],[1281,429],[1279,439],[1277,449],[1277,459],[1275,469],[1276,479],[1277,489],[1277,499],[1276,509],[1277,519],[1279,529],[1282,539],[1286,549],[1289,559],[1292,569],[1294,579],[1297,589],[1299,599],[1303,609],[1374,619],[1376,629],[1376,639],[1374,649],[1379,659],[1548,669],[1613,674],[1622,674],[1658,669],[1700,659],[1728,649],[1745,639],[1752,629],[1760,619],[1765,609],[1769,599],[1776,589],[1785,579],[1791,569],[1796,559],[1798,549],[1801,539],[1801,529],[1803,519],[1804,509],[1802,499],[1802,489],[1804,479],[1804,469],[1802,459],[1802,449],[1803,439],[1803,429],[1803,419],[1798,409],[1795,399],[1787,389],[1774,379],[1762,369],[1753,359],[1743,349],[1732,339],[1700,329],[1672,319],[1644,309],[1598,299]],[[654,937],[577,947],[515,957],[495,967],[486,977],[478,987],[471,997],[465,1007],[458,1017],[451,1027],[447,1037],[444,1047],[444,1057],[442,1067],[443,1077],[443,1087],[442,1097],[441,1107],[442,1117],[442,1127],[440,1137],[439,1147],[437,1157],[437,1167],[436,1177],[436,1187],[439,1197],[443,1207],[450,1217],[457,1227],[466,1237],[474,1247],[482,1257],[496,1267],[528,1277],[567,1287],[593,1297],[642,1307],[670,1307],[835,1297],[854,1287],[869,1277],[887,1267],[907,1257],[924,1247],[935,1237],[941,1227],[945,1217],[951,1207],[953,1197],[959,1187],[962,1177],[966,1167],[967,1157],[969,1147],[969,1137],[967,1127],[967,1117],[967,1107],[966,1097],[961,1087],[960,1077],[956,1067],[953,1057],[948,1047],[947,1037],[943,1027],[940,1017],[934,1007],[928,997],[865,987],[864,977],[863,967],[863,957],[862,947],[670,937]],[[1526,937],[1375,947],[1375,957],[1376,967],[1376,977],[1375,987],[1311,997],[1303,1007],[1298,1017],[1294,1027],[1291,1037],[1288,1047],[1287,1057],[1284,1067],[1282,1077],[1279,1087],[1276,1097],[1274,1107],[1274,1117],[1274,1127],[1272,1137],[1271,1147],[1271,1157],[1272,1167],[1275,1177],[1279,1187],[1283,1197],[1288,1207],[1293,1217],[1298,1227],[1304,1237],[1312,1247],[1329,1257],[1352,1267],[1372,1277],[1391,1287],[1410,1297],[1594,1307],[1597,1307],[1653,1297],[1675,1287],[1705,1277],[1741,1267],[1757,1257],[1765,1247],[1773,1237],[1781,1227],[1787,1217],[1795,1207],[1800,1197],[1803,1187],[1804,1177],[1803,1167],[1803,1157],[1802,1147],[1802,1137],[1799,1127],[1799,1117],[1799,1107],[1798,1097],[1795,1087],[1795,1077],[1795,1067],[1793,1057],[1793,1047],[1791,1037],[1787,1027],[1782,1017],[1774,1007],[1766,997],[1758,987],[1751,977],[1740,967],[1728,957],[1673,947],[1584,937]]];
const DAO_GIUA=[[1060,704],[1044,714],[1044,724],[1043,734],[1032,744],[995,754],[991,764],[989,774],[988,784],[988,794],[988,804],[988,814],[988,824],[989,834],[991,844],[999,854],[999,864],[1038,874],[1044,884],[1044,894],[1044,904],[1063,914],[1077,917],[1112,917],[1174,914],[1196,904],[1195,894],[1195,884],[1202,874],[1239,864],[1239,854],[1247,844],[1250,834],[1251,824],[1252,814],[1252,804],[1252,794],[1251,784],[1249,774],[1248,764],[1246,754],[1208,744],[1197,734],[1196,724],[1196,714],[1045,704]];
// quanh Tháp Rùa chỉ đi được hai bên và sân trước
const SAN=[[960,835,1285,935],[960,690,1030,935],[1212,690,1285,935]];
const BRIDGE=[[872,617,1030,733],[1368,617,1210,733],[872,988,1030,880],[1368,988,1210,880]];
const BE=[[900,634],[1008,719],[1340,634],[1232,719],[900,975],[1008,894],[1340,975],[1232,894]];
const sb=CFG.url?supabase.createClient(CFG.url,CFG.key):null;
const P={x:0,y:0,map:'lake',face:1,moving:false}, keys={}, joy={x:0,y:0}, others={}, farms={};
let uid,cat,me,ride=null,slash=0,last=0,timer;

// Âm thanh
const snd=(f,vol,loop)=>{const a=new Audio(`assets/${f}`);a.volume=vol;a.loop=!!loop;return a};
const bgm=snd('nhac_nen.mp3',.35,true), buoc=snd('di_bo.wav',.25,true), bam=snd('tuong_tac.wav',.8);
const phat=a=>a.play().catch(()=>{});
// trình duyệt chỉ cho phát nhạc sau khi người chơi đã chạm hoặc bấm phím
const moNhac=()=>{if(bgm.paused&&!document.hidden)phat(bgm)};
addEventListener('pointerup',moNhac);addEventListener('keydown',moNhac);
document.addEventListener('visibilitychange',()=>{if(document.hidden){bgm.pause();buoc.pause()}else moNhac()});

function modal(h){$('#modal').hidden=!h;$('#modal').innerHTML=h||''}
function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(timer);timer=setTimeout(()=>e.hidden=true,2000)}
function menu(title,rows,close='Đóng'){
  modal(`<h3>${title}</h3>`+rows.map(([t,,off],i)=>`<button data-i="${i}" ${off?'disabled':''}>${t}</button>`).join('')+`<button id="x">${close}</button>`);
  all('[data-i]').forEach(b=>b.onclick=()=>rows[b.dataset.i][1]());$('#x').onclick=()=>modal();
}

async function start(){
  if(!sb){uid='offline';return load()}
  const {data}=await sb.auth.getSession();
  if(data.session){
    // tài khoản đã bị xóa trên Supabase mà máy còn nhớ phiên cũ thì đăng xuất
    const {error}=await sb.auth.getUser();
    if(error&&error.status>=400&&error.status<500)await sb.auth.signOut({scope:'local'});
    else{uid=data.session.user.id;return load()}
  }
  modal('<h3>Nông trại Hồ Gươm</h3><input id="tk" placeholder="Tên tài khoản" maxlength="16" autocapitalize="off" autocomplete="username" spellcheck="false"><input id="pw" type="password" placeholder="Mật khẩu (từ 6 ký tự)"><button id="in">Đăng nhập</button><button id="up">Tạo tài khoản</button><p id="err"></p>');
  const bao=t=>$('#err').textContent=t;
  const go=async f=>{
    const ten=$('#tk').value.trim().toLowerCase(), mk=$('#pw').value;
    if(!/^[a-z0-9_]{3,16}$/.test(ten))return bao('Tên từ 3 đến 16 ký tự: chữ không dấu, số hoặc _');
    if(mk.length<6)return bao('Mật khẩu từ 6 ký tự');
    // Supabase bắt buộc có email, nên game tự ghép một địa chỉ ẩn từ tên tài khoản
    const {data,error}=await sb.auth[f]({email:`${ten}@nongtrai.app`,password:mk});
    if(error){
      const m=error.message;
      return bao(/invalid login/i.test(m)?'Sai tên tài khoản hoặc mật khẩu':/already registered/i.test(m)?'Tên này đã có người dùng':m);
    }
    if(!data.session)return bao('Cần tắt Confirm email trong Supabase');
    uid=data.user.id;load();
  };
  $('#in').onclick=()=>go('signInWithPassword');$('#up').onclick=()=>go('signUp');
}
async function dangXuat(){await sb.auth.signOut({scope:'local'});location.reload()}
async function load(){
  let rows;
  if(sb){const r=await sb.from('players').select();if(r.error)return modal('Lỗi: '+r.error.message);rows=r.data}
  else try{rows=JSON.parse(localStorage.getItem('farm2')||'[]')}catch(e){rows=[]}
  rows.forEach(r=>farms[r.cat]=r.data);
  const mine=rows.find(r=>r.user_id==uid);
  if(mine)return play(mine.cat,mine.data);
  modal('<h3>Chọn mèo của bạn</h3>'+CATS.map((c,i)=>`<button data-c="${i}" ${farms[i]?'disabled':''}><div class="av" style="background-image:url(assets/${c}.png)"></div>${NAMES[i]}</button>`).join('')+(rows.length>3?'<p>Nông trại đã đủ 4 người.</p>':'')+(sb?'<button id="out">Đăng xuất</button>':''));
  if(sb)$('#out').onclick=dangXuat;
  all('[data-c]').forEach(b=>b.onclick=async()=>{
    const i=+b.dataset.c, d={xu:50,tiles:5,crops:{},seeds:[5,0,0],items:[0,0,0]};
    if(sb){
      const {error}=await sb.from('players').insert({user_id:uid,cat:i,data:d});
      if(error){
        if(error.code=='23503')return dangXuat();
        toast(error.code=='23505'?'Mèo này vừa có người chọn':'Lỗi: '+error.message);return load();
      }
    }
    play(i,d);if(!sb)save();
  });
}
function play(c,d){
  cat=c;me=farms[c]=d;[P.x,P.y]=START[c];modal();$('#hud').hidden=$('#ui').hidden=false;hud();
  if(sb)noiMang();
  // iPhone không cho web tự bật toàn màn hình, chỉ toàn màn hình khi mở từ biểu tượng ngoài màn hình chính
  if(/iPhone|iPod/.test(navigator.userAgent)&&!navigator.standalone){toast('Toàn màn hình: Chia sẻ → Thêm vào MH chính');clearTimeout(timer);timer=setTimeout(()=>$('#toast').hidden=true,8000)}
  requestAnimationFrame(loop);
}
const hud=()=>$('#xu').textContent=me.xu;
async function save(){
  hud();
  if(!sb){try{localStorage.setItem('farm2',JSON.stringify([{user_id:uid,cat,data:me}]))}catch(e){toast('Máy không cho lưu, thoát game sẽ mất tiến trình')}return}
  canLuu=true;if(dangLuu)return;dangLuu=true;
  while(canLuu){
    canLuu=false;
    const {error}=await sb.from('players').update({data:me}).eq('user_id',uid);
    if(error)toast('Chưa lưu được, hãy kiểm tra mạng');
  }
  dangLuu=false;
}
let dangLuu=false, canLuu=false;

const prog=c=>Math.min(1,(Date.now()-c.at+c.b)/(SEEDS[c.t].time*1000));
// Ruộng xếp thành các khối 3×3 sát nhau: mua đầy một khối rồi mới sang khối kế (3 khối ngang, 2 khối dọc)
const MAXO=54;
const tile=(c,i)=>{const b=i/9|0,o=i%9;return [FARM[c][0]+b%3*102+o%3*32,FARM[c][1]+(b/3|0)*102+(o/3|0)*32]};
// các thửa cùng khối 3×3 với thửa i
const khoi=i=>i<0?[]:Array.from({length:9},(_,k)=>(i/9|0)*9+k).filter(k=>k<me.tiles);
// thửa trống gần nhất trong tầm với
function oTrong(){
  let best=-1,dist=34;
  if(P.map=='lake')for(let i=0;i<me.tiles;i++){if(me.crops[i])continue;const [x,y]=tile(cat,i),d=Math.hypot(P.x-x-16,P.y-y-16);if(d<dist){dist=d;best=i}}
  return best;
}
const uot=p=>prog(p)<1&&choTuoi(p)>0; // đất còn ướt trong lúc chờ
// tưới xong phải chờ hết 25% thời gian lớn của cây mới tưới tiếp được (c.tuoi = lúc tưới gần nhất)
const choTuoi=c=>Math.max(0,(c.tuoi||0)+SEEDS[c.t].time*250-Date.now());
const canWater=c=>c&&prog(c)<1&&!choTuoi(c);
function near(){
  let best=-1,dist=34;
  if(P.map=='lake')for(let i=0;i<me.tiles;i++){const [x,y]=tile(cat,i),d=Math.hypot(P.x-x-16,P.y-y-16);if(d<dist){dist=d;best=i}}
  return best;
}
const busy=()=>ride||!$('#modal').hidden;
let tia={at:0,o:[]};
function water(){
  const ds=khoi(near());if(busy()||!ds.length)return;
  const can=ds.filter(i=>canWater(me.crops[i]));
  if(!can.length){
    const cho=ds.map(i=>me.crops[i]).filter(c=>c&&prog(c)<1).map(choTuoi);
    return toast(cho.length?`Đất còn ướt, chờ ${Math.ceil(Math.min(...cho)/1000)} giây nữa`:'Không có cây cần tưới');
  }
  for(const i of can){const c=me.crops[i];c.b+=SEEDS[c.t].time*100;c.tuoi=Date.now()}
  tia={at:Date.now(),o:ds.map(i=>tile(cat,i))};keuLai(bam);toast(`Đã tưới ${can.length} cây, lớn nhanh thêm 10%`);save();
}
// ----- Thanh hạt giống -----
let chonHat=0, thanhCu='', moThanh=false;
function trong(){
  if(busy()||(typeof cau!='undefined'&&cau))return;
  if(!me.seeds.some(Boolean))return toast('Chưa có hạt, mua ở cửa hàng');
  if(!me.seeds[chonHat])chonHat=me.seeds.findIndex(Boolean);
  const i=oTrong();if(i<0)return;
  me.seeds[chonHat]--;me.crops[i]={t:chonHat,at:Date.now(),b:0,w:0};keuLai(bam);save();
}
function thanhHat(){
  // đi xa ruộng hoặc hết hạt thì đóng thanh
  if(near()<0||!me.seeds.some(Boolean))moThanh=false;
  const hien=moThanh&&!busy()&&!(typeof cau!='undefined'&&cau);
  $('#gieo').hidden=!hien;if(!hien)return;
  if(!me.seeds[chonHat])chonHat=me.seeds.findIndex(Boolean);
  const moi=chonHat+':'+me.seeds.join();if(moi==thanhCu)return;thanhCu=moi;
  $('#hat').innerHTML=SEEDS.map((s,t)=>me.seeds[t]?`<button class="o${t==chonHat?' chon':''}" data-h="${t}" aria-label="Hạt ${s.n}"><i style="background-position:-${t*32}px 0"></i><b>${me.seeds[t]}</b></button>`:'').join('');
  all('[data-h]').forEach(b=>b.onclick=()=>{chonHat=+b.dataset.h});
}
function act(){
  bam.currentTime=0;phat(bam);
  if(busy())return;
  if(P.map=='street'){if(hoiCo())return;if(Math.abs(P.x-TIEM_PK)<70)tiemPK();return}
  if(Math.hypot(P.x-SHOP[0],P.y-SHOP[1])<75)return shop();
  const i=near();if(i<0)return toast('Lại gần thửa ruộng hoặc Tháp Rùa');
  const c=me.crops[i];
  if(!c||prog(c)<1){
    if(oTrong()>=0&&me.seeds.some(Boolean)){if(moThanh)trong();else moThanh=true;return}
    if(!c)return toast('Chưa có hạt, mua ở cửa hàng');
    return toast(`${SEEDS[c.t].n}: còn ${Math.ceil((1-prog(c))*SEEDS[c.t].time)} giây`);
  }
  const s=SEEDS[c.t];
  const n=s.get[0]+Math.random()*(s.get[1]-s.get[0]+1)|0;
  me.items[c.t]+=n;delete me.crops[i];toast(`+${n} ${s.n}`);save();
}
const xuKeu=snd('giao_dich.wav',.6);
const mapKeu=snd('tuong_tac.wav',.8), chatKeu=snd('tuong_tac.wav',.8), ufoKeu=snd('ufo.wav',.5);
const keuLai=a=>{const t=performance.now();if(t-a.luc<120)return;a.luc=t;a.currentTime=0;phat(a)};
let tabShop='mua';
const hinhHat=t=>`<i class="hinh" style="background:url(assets/hat.png) -${t*48}px 0/144px 48px"></i>`;
const hoa=t=>t[0].toUpperCase()+t.slice(1);
const HINH_DAT='<i class="hinh" style="background:url(assets/dat.png) 0 0/48px 48px"></i>';
// cay.png: mỗi hàng 1 loại cây, cột 0 là mầm, cột 3 là cây chín
const hinhCay=(t,cot)=>`<i class="hinh" style="background:url(assets/cay.png) -${cot*48}px -${t*48}px/192px 144px"></i>`;
document.head.insertAdjacentHTML('beforeend',`<style>
#modal .tab{display:flex;gap:4px}
#modal .tab button.chon{border-image-source:url(assets/o_cam.png)}
.hang{display:flex;align-items:center;gap:8px;text-align:left;padding:2px 0}
.hang .hinh{width:48px;height:48px;flex:none;image-rendering:pixelated}
.hang span{flex:1;line-height:1.15}
#modal .hang button{width:96px;flex:none}
</style>`);
function shop(){
  const price=30+10*(me.tiles-5);
  const broke=me.xu<2&&![...me.seeds,...me.items].some(Boolean)&&!Object.keys(me.crops).length;
  const deal=(cost,f)=>()=>{me.xu-=cost;f();xuKeu.currentTime=0;phat(xuKeu);save();shop()};
  const hang=tabShop=='mua'?[
    ...SEEDS.map((x,t)=>[hinhHat(t),`Hạt ${x.n}`,`có ${me.seeds[t]}`,`${x.buy} xu`,deal(x.buy,()=>me.seeds[t]++),me.xu<x.buy]),
    [HINH_DAT,'Thửa ruộng',`${me.tiles}/${MAXO}`,me.tiles>=MAXO?'Đủ':`${price} xu`,deal(price,()=>me.tiles++),me.tiles>=MAXO||me.xu<price],
    ...(broke?[[hinhHat(0),'Hạt xà lách','tặng khi hết vốn','Nhận',deal(0,()=>me.seeds[0]++),false]]:[])
  ]:SEEDS.map((x,t)=>me.items[t]>0&&[hinhCay(t,3),hoa(x.n),`có ${me.items[t]} · ${x.sell} xu/cái`,`+${me.items[t]*x.sell} xu`,deal(-me.items[t]*x.sell,()=>me.items[t]=0),false]).filter(Boolean);
  const cuon=$('#modal').scrollTop;
  modal(`<h3>Cửa hàng · ${me.xu} xu</h3><div class="tab"><button data-tab="mua">Mua</button><button data-tab="ban">Bán</button></div>`+
    hang.map(([h,ten,phu,nut,,off],i)=>`<div class="hang">${h}<span>${ten}<br><small>${phu}</small></span><button data-i="${i}" ${off?'disabled':''}>${nut}</button></div>`).join('')+
    (hang.length?'':'<p>Chưa có rau để bán. Thu hoạch rồi quay lại nhé.</p>')+'<button id="x">Đóng</button>');
  $('#modal').scrollTop=cuon;
  all('[data-tab]').forEach(b=>{b.classList.toggle('chon',b.dataset.tab==tabShop);b.onclick=()=>{tabShop=b.dataset.tab;shop()}});
  all('[data-i]').forEach(b=>b.onclick=hang[b.dataset.i][4]);
  $('#x').onclick=()=>modal();
}

function walk(x,y){
  if(P.map=='street')return x>16&&x<816&&y>245&&y<302;
  const trong=v=>{let r=false;for(let i=0,k=v.length-1;i<v.length;k=i++){const [a,b]=v[i],[c,d]=v[k];if(b>y!=d>y&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
  return DAO.some(trong)
    ||trong(DAO_GIUA)&&SAN.some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d)
    ||BE.some(([a,b])=>((x-a)/24)**2+((y-b)/15)**2<1)
    ||BRIDGE.some(([a,b,c,d])=>{
      const t=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2)));
      return Math.hypot(x-a-t*(c-a),y-b-t*(d-b))<18});
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// UFO: mỗi nửa 2,8s gồm bay tới, hút/thả mèo, bay đi
function ufo(){
  if(!ride)return {lift:0,show:true};
  let s=(performance.now()-ride.t)/1000;
  if(s>=2.8&&!ride.done){ride.done=true;P.map=P.map=='lake'?'street':'lake';[P.x,P.y]=P.map=='lake'?START[cat]:[320,275]}
  if(s>=5.6){ride=null;return {lift:0,show:true}}
  const down=s>=2.8, u=s%2.8, k=u<.8?1-u/.8:u>2?(u-2)/.8:0, b=clamp((u-.8)/1.2,0,1);
  return {x:P.x-32+(u>2?1:-1)*k*300,y:P.y-138-k*250,lift:(down?1-b:b)*105,show:down?u>.8:u<2};
}
function drawCat(p,c,lift=0){
  const row=p.moving?(p.face<0?2:1):0, f=Math.floor(Date.now()/(p.moving?110:260))%6;
  const z=g.getTransform().a, khop=v=>Math.round(v*z)/z;
  const x=khop(p.x-16), y=khop(p.y-30-lift);
  g.drawImage(IM.cats[c],f*32,row*32,32,32,x,y,32,32);
  if(typeof veDo=='function')veDo(c,x,y,row,f);
}
const GOC_CAY=298;
function draw(){
  const lake=P.map=='lake', mw=lake?2240:832, mh=lake?1600:360;
  const u=ufo();
  const W=cv.width,H=cv.height,pho=P.map=='street',
    z=pho?Math.max(H/360,W/mw):Math.max(1,Math.round(H/360),Math.ceil(W/mw),Math.ceil(H/mh)); // phố: luôn thấy trọn dãy nhà
  const khop=v=>Math.round(v*z)/z; // bám đúng điểm ảnh màn hình
  const cx=khop(clamp(P.x-W/z/2,0,mw-W/z)), cy=khop(pho?mh-H/z:clamp(P.y-H/z/2,0,mh-H/z)); // phố: bám đáy, chỉ trượt ngang
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#bfe6ff';g.fillRect(0,0,W,H);
  g.setTransform(z,0,0,z,-cx*z,-cy*z);g.imageSmoothingEnabled=false;
  g.drawImage(IM[P.map],0,0);
  if(lake){
    for(const c in farms)for(let i=0;i<farms[c].tiles;i++){
      const [x,y]=tile(c,i),p=farms[c].crops[i];
      g.drawImage(p&&uot(p)?IM.wet:IM.soil,x,y,32,32);
    }
    for(const c in farms)for(let i=0;i<farms[c].tiles;i++){
      const [x,y]=tile(c,i),p=farms[c].crops[i];if(!p)continue;
      const stage=prog(p)>=1?3:prog(p)*3|0;g.drawImage(IM.crop,stage*16,p.t*16,16,16,x,y-6,32,32);
      if(c==cat&&canWater(p)){g.fillStyle='#8fe3ff';g.fillRect(x+25,y+2,4,6)}
    }
    const nt=(Date.now()-tia.at)/150|0;if(nt<4)for(const [x,y] of tia.o)g.drawImage(IM.splash,nt*16,0,16,16,x,y-8,32,32);
    g.font='16px Pixel, monospace';g.textAlign='center';g.fillStyle='#f5d9a0';g.fillRect(1080,846,80,22);g.fillStyle='#4a2c17';g.fillText('Cửa hàng',1120,862);
    const i=near();if(i>=0){const t=oTrong(),[x,y]=tile(cat,moThanh&&t>=0?t:i);g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(x+1,y+1,30,30)}
  }
  // vẽ từ xa tới gần; ở phố, mèo đứng cao hơn gốc cây thì bị cây che
  const ds=[];
  for(const c in others){const o=others[c];if(o.map==P.map&&Date.now()-o.at<3000)ds.push({p:o,c,o,sau:o.y})}
  if(u.show)ds.push({p:P,c:cat,lift:u.lift,sau:u.lift?9999:P.y});
  ds.sort((a,b)=>a.sau-b.sau);
  let coCay=P.map!='street';
  const veCay=()=>{g.drawImage(IM.trees,0,0);veCo();coCay=true};
  for(const d of ds){
    if(!coCay&&d.sau>=GOC_CAY)veCay();
    drawCat(d.p,d.c,d.lift);if(d.o&&Date.now()-d.o.slash<180)veChem(d.o);
  }
  if(!coCay)veCay();
  // tên và khung chat luôn nằm trên cây cho dễ đọc
  for(const d of ds)if(d.o)veTen(d.o,d.o.n,loi[d.c]);else veTen({x:P.x,y:P.y-u.lift},ten,loi[cat]);
  if(Date.now()-slash<180)veChem(P);
  if(ride)g.drawImage(IM.ufo,u.x,u.y);
}
function loop(t){
  const dt=Math.min(.05,(t-last)/1000);last=t;
  let dx=joy.x||!!keys.r-!!keys.l, dy=joy.y||!!keys.d-!!keys.u;
  if(busy())dx=dy=0;
  P.moving=!!(dx||dy);if(Math.abs(dx)>.2)P.face=Math.sign(dx);
  const s=110*dt/Math.max(1,Math.hypot(dx,dy)), x0=P.x, y0=P.y;
  if(dx&&walk(P.x+dx*s,P.y))P.x+=dx*s;
  if(dy&&walk(P.x,P.y+dy*s))P.y+=dy*s;
  if(!P.moving){if(!buoc.paused){buoc.pause();buoc.currentTime=0}}else if(buoc.paused)phat(buoc);
  if(sb){guiViTri(dt>0?(P.x-x0)/dt:0,dt>0?(P.y-y0)/dt:0);lamMuot(dt)}
  draw();
  const ds=khoi(near());
  $('#water').hidden=!!ride||!ds.some(i=>me.crops[i]&&prog(me.crops[i])<1);$('#water').style.opacity=ds.some(i=>canWater(me.crops[i]))?1:.45;
  thanhHat();
  requestAnimationFrame(loop);
}

// Cần điều khiển: kéo nút tròn về hướng muốn đi, kéo càng xa đi càng nhanh (tối đa bằng tốc độ cũ)
const R=45; let ngon=null;
function keo(e){
  const r=$('#joy').getBoundingClientRect();
  let x=e.clientX-r.left-r.width/2, y=e.clientY-r.top-r.height/2;
  const d=Math.hypot(x,y); if(d>R){x*=R/d;y*=R/d}
  $('#nut').style.transform=`translate(${x}px,${y}px)`;
  const chet=Math.hypot(x,y)<10; joy.x=chet?0:x/R; joy.y=chet?0:y/R;
}
function nha(){ngon=null;joy.x=joy.y=0;$('#nut').style.transform=''}
const can=$('#joy');
// chuột trên máy tính
const tha=e=>{if(e.pointerType=='mouse'&&e.pointerId===ngon)nha()};
can.onpointerdown=e=>{if(e.pointerType!='mouse')return;ngon=e.pointerId;can.setPointerCapture(ngon);keo(e)};
can.onpointermove=e=>{if(e.pointerType=='mouse'&&e.pointerId===ngon)keo(e)};
can.onpointerup=can.onpointercancel=tha;
// Cảm ứng: iPhone hay làm mất sự kiện nhả tay của pointer nên dùng touch.
// Ngón mới chạm vào cần luôn giành quyền điều khiển, nên cần không bao giờ bị kẹt.
can.addEventListener('touchstart',e=>{const t=e.changedTouches[0];ngon=t.identifier;keo(t)},{passive:true});
addEventListener('touchmove',e=>{
  for(const t of e.changedTouches)if(t.identifier===ngon)keo(t);
  if(!e.target.closest?.('#modal,#log'))e.preventDefault(); // không cho Safari kéo, phóng trang
},{passive:false});
const hetCham=e=>{if(ngon!==null&&![...e.touches].some(t=>t.identifier===ngon))nha()};
addEventListener('touchend',hetCham);addEventListener('touchcancel',hetCham);
addEventListener('blur',nha);document.addEventListener('visibilitychange',nha);
// chặn phóng to khi bấm nhanh liên tiếp hoặc chụm hai ngón
for(const id of ['#c','#joy','#atk','#use','#water'])$(id).addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
for(const ev of ['gesturestart','dblclick'])addEventListener(ev,e=>e.preventDefault(),{passive:false});
const attack=()=>{if(busy()||Date.now()-slash<220)return;slash=Date.now();keu();gui('a',{cat})};
$('#atk').onclick=attack;$('#use').onclick=act;$('#water').onclick=water;
$('#map').onclick=()=>{if(!ride)keuLai(mapKeu);if(!ride)menu(`Đi sang ${P.map=='lake'?'phố':'hồ Gươm'}?`,[['Đồng ý',()=>{modal();ride={t:performance.now()};keuLai(ufoKeu)}]],'Ở lại')};
const KEY={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',w:'u',s:'d',a:'l',d:'r'};
onkeydown=e=>{if(!me||e.target.tagName=='INPUT')return;if(KEY[e.key])keys[KEY[e.key]]=1;if(e.key=='e')act();if(e.key=='q')water();if(e.key==' ')attack()};
onkeyup=e=>{if(KEY[e.key])keys[KEY[e.key]]=0};
onresize=()=>{const r=Math.min(2,devicePixelRatio||1);cv.width=Math.round(innerWidth*r);cv.height=Math.round(innerHeight*r);cv.style.width=innerWidth+'px';cv.style.height=innerHeight+'px'};onresize();
// iOS đổi kích thước chậm một nhịp sau khi xoay máy
addEventListener('orientationchange',()=>setTimeout(onresize,350));
// Chặn menu hiện ra khi đè lâu (trừ ô nhập email/mật khẩu)
for(const ev of ['contextmenu','dragstart','selectstart'])addEventListener(ev,e=>{if(e.target.tagName!='INPUT')e.preventDefault()});
// Chạm vào màn hình là vào toàn màn hình, khóa ngang (trình duyệt bắt buộc phải có thao tác chạm)
addEventListener('pointerup',async e=>{
  const el=document.documentElement;
  if(e.pointerType=='mouse'||e.target.tagName=='INPUT'||document.fullscreenElement||!el.requestFullscreen)return;
  try{await el.requestFullscreen({navigationUI:'hide'});await screen.orientation.lock('landscape')}catch(err){}
});
// ===== Chơi chung: vị trí, tên, đòn đánh, chat =====
let ch=null, san=false, ten='', lanGui=0, truoc='';
const cao=snd('meo_cao.wav',.25);
const gui=(event,payload)=>{if(san)ch.send({type:'broadcast',event,payload})};

async function noiMang(){
  const {data}=await sb.auth.getSession();
  ten=data.session.user.email.split('@')[0];
  $('#nutchat').hidden=false;
  ch=sb.channel('farm');
  ch.on('broadcast',{event:'p'},({payload:p})=>nhanViTri(p))
    .on('broadcast',{event:'a'},({payload:p})=>{
      const o=others[p.cat];if(!o)return;
      o.slash=Date.now();
      if(o.map==P.map&&Math.hypot(o.x-P.x,o.y-P.y)<250)keu();
    })
    .on('broadcast',{event:'co'},({payload:m})=>nhanCo(m))
    .on('broadcast',{event:'c'},({payload:m})=>themTin(m))
    .on('postgres_changes',{event:'*',schema:'public',table:'players'},({new:r})=>{if(r.cat!==undefined&&r.cat!=cat)farms[r.cat]=r.data})
    .subscribe(s=>{san=s=='SUBSCRIBED'});
}

// Gửi khi đang đi (khoảng 5 lần/giây) hoặc khi đổi hướng; đứng yên thì 1 giây một lần
function guiViTri(vx,vy){
  const now=Date.now(), moi=[P.moving,P.face,P.map,Math.round(vx/40),Math.round(vy/40)].join();
  const cho=moi!=truoc?80:P.moving?180:1000;
  if(!san||now-lanGui<cho)return;
  lanGui=now;truoc=moi;
  gui('p',{cat,n:ten,x:P.x,y:P.y,vx,vy,map:P.map,face:P.face,moving:P.moving});
}
function nhanViTri(p){
  const o=others[p.cat], moi=!o||o.map!=p.map||Date.now()-o.at>3000;
  others[p.cat]={...o,...p,tx:p.x,ty:p.y,x:moi?p.x:o.x,y:moi?p.y:o.y,at:Date.now()};
}
// Trượt dần tới vị trí dự đoán để người chơi khác không bị giật
function lamMuot(dt){
  for(const c in others){
    const o=others[c], tre=Math.min(.3,(Date.now()-o.at)/1000);
    const x=o.tx+o.vx*tre, y=o.ty+o.vy*tre;
    if(Math.hypot(x-o.x,y-o.y)>120){o.x=x;o.y=y}
    else{const k=1-Math.exp(-12*dt);o.x+=(x-o.x)*k;o.y+=(y-o.y)*k}
  }
}

function veTen(p,n,loiNoi){
  if(!n)return;
  g.font='16px Pixel, monospace';g.textAlign='center';g.lineJoin='miter';g.miterLimit=2;g.lineWidth=3;g.strokeStyle='#4a2c17';
  g.fillStyle='#fff';g.strokeText(n,p.x,p.y-36);g.fillText(n,p.x,p.y-36);
  if(loiNoi&&Date.now()-loiNoi.at<5000){
    const t=loiNoi.t.length>28?loiNoi.t.slice(0,27)+'…':loiNoi.t, w=g.measureText(t).width+10;
    g.fillStyle='#fff';g.fillRect(p.x-w/2,p.y-66,w,18);g.fillStyle='#4a2c17';g.fillText(t,p.x,p.y-53);
  }
}
function veChem(p){g.fillStyle='#fff';for(let j=0;j<3;j++)for(let k=0;k<6;k++)g.fillRect(p.x+p.face*(14+k*2+j*5),p.y-24+k*3,3,3)}
function keu(){cao.currentTime=0;phat(cao)}

// ----- Chat chữ -----
const loi={};
function themTin({cat:c,n,t}){
  loi[c]={t:String(t).slice(0,80),at:Date.now()};keuLai(chatKeu);
  const d=document.createElement('p');d.textContent=`${n}: ${loi[c].t}`;
  const log=$('#log');log.append(d);while(log.children.length>30)log.firstChild.remove();log.scrollTop=log.scrollHeight;
  if($('#chat').hidden&&c!==cat){$('#nutchat').classList.add('moi');toast(d.textContent)}
}
$('#nutchat').onclick=()=>{keuLai(chatKeu);const e=$('#chat');e.hidden=!e.hidden;$('#nutchat').classList.remove('moi');$('#log').scrollTop=$('#log').scrollHeight};
$('#dong').onclick=()=>{$('#chat').hidden=true;$('#tin').blur()};
$('#chat form').onsubmit=e=>{
  e.preventDefault();
  const t=$('#tin').value.trim();if(!t)return;
  if(!san)return toast('Chưa nối được mạng');
  const m={cat,n:ten,t};gui('c',m);themTin(m);$('#tin').value='';
};


start();
