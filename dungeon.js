// ===== DUNGEON (nạp sau phu_kien.js) =====
const XOAY=[1120,1192], MEO_CB=[200,190], RUONG=[320,130], CONG=[540,180], RONG={hub:840,dg:960};
const BAC=[['Thường','#8a7f76'],['Tốt','#2f7fc4'],['Hiếm','#c98a12']];
const VK={ // tên, bậc, sát thương, tầm, hồi (ms), màu
  go:['Kiếm gỗ',0,10,42,300,'#b07a45'],sat:['Kiếm sắt',0,15,44,300,'#cfd6dc'],giao:['Giáo tre',0,14,62,350,'#8fb84a'],
  bac:['Kiếm bạc',1,20,48,280,'#eef6ff'],bua:['Búa đá',1,31,44,700,'#9a948e'],thien:['Kiếm Thuận Thiên',2,30,54,260,'#ffd84a']};
const GIAP={ // tên, bậc, % giảm sát thương, màu
  vai:['Áo vải',0,10,'#5b79a8'],tre:['Giáp tre',0,20,'#8fb84a'],sat:['Giáp sắt',1,35,'#aab4bd'],rua:['Giáp mai rùa',2,55,'#3f8a4f']};
const D=()=>me.dg||(me.dg={vk:{},giap:{},cam:'',mac:''});
const trongHam=()=>P.map=='hub'||P.map=='dg';
const gan=(a,r)=>Math.hypot(P.x-a[0],P.y-a[1])<r;
// cả đoạn cầu phía dưới tính là gần xoáy, ở đó không câu cá
const oXoay=()=>Math.abs(P.x-XOAY[0])<60&&P.y>990&&P.y<1220;
const DUNG_NHAM=[[250,230,70,34],[520,170,60,28],[700,270,80,34]]; // x,y, bán kính ngang, dọc

// ảnh và âm thanh của hầm: assets/ham_*
const HA={};for(const n of ['doi','cua','trum','ruong','cong','xoay','dungnham','cau','vukhi','giap','ngoc','meo_cb','nen','lua','no','hub','binh_mau','hoi','guc','to_doi','bua'])HA[n]=img('ham_'+n);
const S={};for(const n of ['chem','trung','dau','chet','ruong','xoay','cong','thang','thua','phun','lao','no'])S[n]=snd(`ham_${n}.wav`,.6);
const kh_=(a,i,w,h,x,y,W=w,Hh=h)=>g.drawImage(a,i*w,0,w,h,x,y,W,Hh);

// cầu từ đảo Tháp Rùa xuống xoáy nước, vẽ thẳng vào ảnh bản đồ
function veCau(){
  const c=document.createElement('canvas');c.width=2240;c.height=1600;const x=c.getContext('2d');x.drawImage(IM.lake,0,0);
  x.drawImage(HA.cau,1072,904);
  IM.lake=c;
}
Promise.all([IM.lake,HA.cau].map(a=>a.decode())).then(veCau);

const walkCu=walk;
walk=function(x,y){
  // thân cầu và sàn gỗ cuối cầu
  if(P.map=='lake'&&(x>1102&&x<1138&&y>880&&y<1166||x>1090&&x<1150&&y>1140&&y<1166))return true;
  if(P.map=='dg'&&mau<=0)return false;
  if(!trongHam())return walkCu(x,y);
  if(P.map=='hub')return ((x-420)/272)**4+((y-188)/126)**4<1; // trên mặt đảo
  return x>20&&x<RONG[P.map]-20&&y>(P.map=='dg'?142:96)&&y<340&&!(P.map=='dg'&&DUNG_NHAM.some(([a,b,w,h])=>((x-a)/w)**2+((y-b)/h)**2<1));
};
function sang(map,x,y){P.map=map;P.x=x;P.y=y;quai=[];dan=[];vung=[];if(map!='dg'){tran=null;mau=100}keuLai(mapKeu)}

// ----- chiến đấu -----
// Đánh chung: máy đội trưởng điều khiển quái, đồng đội gửi đòn đánh lên và nhận lại tình trạng trận.
// Đi một mình cũng là một đội 1 người, mình làm đội trưởng.
let mau=100, quai=[], hut=null, truocT=0, chemCu=0, danhCu=0, dauCu=0;
let tran=null, phong=null, dan=[], vung=[];
const hoi={}; // lúc mỗi mèo uống bình máu, để vẽ hiệu ứng
const LOAI={doi:[24,70,8,12,'#7a2f55'],cua:[45,42,14,15,'#e0602c'],trum:[450,34,20,38,'#3f8a4f']}; // máu, tốc độ, sát thương, cỡ, màu
const DOT=[['doi','doi','doi','doi'],['doi','cua','doi','cua','cua'],['trum','doi','doi']];
const dong=()=>tran&&tran.ds.length>1;

// còn đánh được: mình và các đồng đội đang ở trong ải, chưa gục
function conSong(){
  const ds=mau>0?[{c:cat,x:P.x,y:P.y}]:[];
  for(const c of tran.ds){if(c==cat)continue;const o=others[c];
    if(o&&o.doi==tran.id&&o.map=='dg'&&Date.now()-o.at<5000&&o.mau>0)ds.push({c,x:o.x,y:o.y})}
  return ds;
}
// đồng đội mới vào chưa kịp gửi tin thì đừng vội tính là gục
const dangToi=()=>Date.now()-tran.t0<6000&&tran.ds.some(c=>c!=cat&&!tran.da[c]);

function raDot(){
  const he=1+.6*(tran.ds.length-1); // càng đông quái càng trâu
  quai=DOT[tran.dot].map((k,i)=>{const hp=Math.round(LOAI[k][0]*he);return {id:++tran.nid,k,x:820-(i%2)*90,y:160+i*45%170,hp,max:hp}});
  baoDot();
}
const baoDot=()=>toast(tran.dot==2?'Rùa Lửa xuất hiện!':`Đợt ${tran.dot+1}/3`);
function vaoAi(id='',ds=[cat],chu=true,host=cat){
  if(!D().cam)return toast('Nhận kiếm ở Mèo chiến binh trước đã');
  phong=null;modal();
  sang('dg',110,165+Math.max(0,ds.indexOf(cat))*45);keuLai(S.cong);mau=100;
  tran={id:id||`${cat}-${Date.now()}`,ds,chu,host,t0:Date.now(),hostAt:Date.now(),da:{},dot:0,nid:0,pot:[],daRot:false,nhat:false,xinBinh:0,
    xu:0,daXu:0,ng:0,daNg:0,thang:false,thua:false,ev:[],hit:[]};
  if(chu)raDot();
}

// những thứ đội trưởng tạo ra (đạn, thiên thạch, tiếng) được phát lại y vậy ở máy đồng đội
function phatEv(e){
  if(e[0]=='d')dan.push({x:e[1],y:e[2],vx:e[3],vy:e[4],t:0});
  else if(e[0]=='v')vung.push({x:e[1],y:e[2],t:e[3]});
  else keuLai(S[e[1]]);
}
const taoEv=(...e)=>{phatEv(e);if(dong())tran.ev.push(e)};

function danhQuai(q,st,day){
  q.hp-=st;q.x=clamp(q.x+day,30,930);q.trung=performance.now();
  if(q.k=='trum'&&!tran.daRot&&q.hp>0&&q.hp<=q.max/2)rotBinh(q);
}
// trùm còn nửa máu: rớt số bình bằng số người đang đánh
function rotBinh(q){
  tran.daRot=true;
  const n=Math.max(1,conSong().length);
  for(let i=0;i<n;i++){
    let x,y,lan=0;
    do{const a=Math.PI/2+i*2*Math.PI/n+lan*.5;x=Math.round(clamp(q.x+Math.cos(a)*(75+lan*6),40,920));y=Math.round(clamp(q.y+12+Math.sin(a)*(55+lan*4),165,325))}
    while(!walk(x,y)&&++lan<20);
    tran.pot.push([i+1,x,y,-1]);
  }
  taoEv('s','ruong');toast(`Rùa Lửa làm rơi ${n} bình máu!`);
}
function giaoBinh(id,c){
  const b=tran.pot.find(p=>p[0]==id);
  if(b&&b[3]<0&&!tran.pot.some(p=>p[3]==c)){b[3]=c;hoi[c]=Date.now()}
}
function nhatBinh(){
  if(!tran.nhat&&mau>0&&mau<100){
    const b=tran.pot.find(p=>p[3]<0&&Math.hypot(P.x-p[1],P.y-p[2])<20);
    // thắng rồi mà đội trưởng đã về thì tự nhặt
    if(b){if(tran.chu||tran.thang&&Date.now()-tran.hostAt>3000)giaoBinh(b[0],cat);else tran.xinBinh=b[0]}
  }
  if(!tran.nhat&&tran.pot.some(p=>p[3]==cat)){
    tran.nhat=true;tran.xinBinh=0;mau=Math.min(100,Math.max(0,mau)+50);hoi[cat]=Date.now();keuLai(S.ruong);toast('Uống bình máu, hồi 50% máu');
  }
}
// ai trong đội cũng nhận đủ xu và ngọc
function thuong(){
  const xu=tran.xu-tran.daXu, ng=tran.ng-tran.daNg;
  if(!(xu>0)&&!(ng>0))return;
  if(xu>0){me.xu+=xu;tran.daXu=tran.xu}
  if(ng>0){D().ngoc=(D().ngoc||0)+2;tran.daNg=tran.ng;toast('Trùm rơi 2 Ngọc Rùa Lửa!')}
  save();
}
function thangAi(){
  keuLai(S.thang);toast('Thắng rồi! Vào cổng bên phải để về');
  if(mau<=0)mau=30; // đồng đội thắng thì mèo gục được đứng dậy
}
function veKhu(loiNhan){sang('hub',380,260);keuLai(S.thua);toast(loiNhan)}

function chuChay(dt,now){
  const chet=quai.filter(q=>q.hp<=0);
  if(chet.length){
    for(const q of chet){tran.xu+=q.k=='trum'?80:4;if(q.k=='trum')tran.ng=1}
    quai=quai.filter(q=>q.hp>0);keuLai(S.chet);
    if(!quai.length){if(tran.dot<2){tran.dot++;raDot()}else{tran.thang=true;thangAi()}}
  }
  const song=conSong();
  for(const q of quai){
    const [,v]=LOAI[q.k];let t=null,d=1e9;
    for(const m of song){const k=Math.hypot(m.x-q.x,m.y-8-q.y);if(k<d){d=k;t=m}}
    if(!t)continue;
    if(q.k=='trum')trumAI(q,dt,t,song);else{d=d||1;q.x+=(t.x-q.x)/d*v*dt;q.y+=(t.y-8-q.y)/d*v*dt}
  }
}
function khachChay(dt){
  const k=1-Math.exp(-10*dt);
  for(const q of quai){
    if(q.st=='lao'){q.x=clamp(q.x+Math.cos(q.goc)*330*dt,40,920);q.y=clamp(q.y+Math.sin(q.goc)*330*dt,160,320)}
    q.x+=(q.tx-q.x)*k;q.y+=(q.ty-q.y)*k;
  }
}

function capNhat(){
  const now=performance.now(), dt=Math.min(.05,(now-truocT)/1000);truocT=now;
  if(hut){
    const k=(now-hut.t)/1500;
    P.x=XOAY[0]+Math.cos(k*14)*30*(1-k);P.y=XOAY[1]+Math.sin(k*14)*18*(1-k);
    if(k>=1){hut=null;sang('hub',380,260);toast('Khu tập hợp dưới đáy hồ')}
    return;
  }
  const moiChem=slash!=chemCu;chemCu=slash;
  if(P.map!='dg'||!tran)return;
  if(!dong()&&busy())return; // đi một mình thì mở bảng là tạm dừng
  const w=VK[D().cam];
  if(moiChem&&mau>0&&w&&now-danhCu>=w[4]){
    danhCu=now;keuLai(S.chem);
    for(const q of quai){const dx=(q.x-P.x)*P.face, r=LOAI[q.k][3];
      if(q.hp>0&&dx>-16&&dx<w[3]+r&&Math.abs(q.y-P.y+8)<26+r){
        const day=P.face*(q.k=='trum'?4:18);keuLai(S.trung);
        if(tran.chu)danhQuai(q,w[2],day);else{q.trung=now;q.hp-=w[2];tran.hit.push([q.id,w[2],day])}
      }}
  }
  if(tran.chu)chuChay(dt,now);else khachChay(dt);
  if(mau>0)for(const q of quai){
    const [,,st,r]=LOAI[q.k];
    if(q.hp>0&&Math.hypot(P.x-q.x,P.y-8-q.y)<r+8&&now-dauCu>800){dauCu=now;biDanh(st)}
  }
  chieuTrum(dt);
  nhatBinh();
  thuong();
  if(mau<=0&&!tran.guc){tran.guc=true;if(dong()&&!tran.thang){keuLai(S.thua);toast('Bạn đã gục, chờ đồng đội đánh tiếp')}}
  if(mau>0)tran.guc=false;
  if(!tran.thang){
    if(tran.chu){
      if(!conSong().length&&!dangToi()){
        if(dong()){tran.thua=true;lanGui=0;guiViTri(0,0)} // báo cả đội trước khi rời
        veKhu(dong()?'Cả đội đã gục, về khu tập hợp':'Bạn đã gục, được đưa về khu tập hợp');
      }
    }else if(Date.now()-tran.hostAt>6000)veKhu('Mất kết nối với đội trưởng');
  }
}

// ----- chiêu của Rùa Lửa: phun cầu lửa, lao tới, mưa thiên thạch -----
const biDanh=st=>{if(mau<=0||tran.thang)return;mau=Math.max(0,mau-Math.round(st*(1-(GIAP[D().mac]?.[2]||0)/100)));keuLai(S.dau)};
function trumAI(q,dt,m,song){
  const nhanh=q.hp<q.max/2?1.4:1, dx=m.x-q.x, dy=m.y-8-q.y, d=Math.hypot(dx,dy)||1;
  q.tg=(q.tg||0)+dt*nhanh;
  const doi=st=>{q.st=st;q.tg=0};
  if(!q.st){q.x+=dx/d*34*nhanh*dt;q.y+=dy/d*34*nhanh*dt;
    if(q.tg>2){q.chieu=((q.chieu??-1)+1)%3;q.goc=Math.atan2(dy,dx);q.phai=dx>0;doi('gong')}}
  else if(q.st=='gong'&&q.tg>.8){
    if(q.chieu==0){for(let i=-2;i<=2;i++){const a=Math.atan2(dy,dx)+i*.3;taoEv('d',Math.round(q.x+(q.phai?34:-34)),Math.round(q.y),Math.round(Math.cos(a)*150),Math.round(Math.sin(a)*150))}taoEv('s','phun');doi('phun')}
    else if(q.chieu==1){taoEv('s','lao');doi('lao')}
    else{ // mỗi người một viên ngay chỗ đứng, còn lại rơi quanh đó
      for(let i=0;i<Math.max(6,song.length+3);i++){const n=song[i%song.length], gan_=i<song.length;
        taoEv('v',Math.round(clamp(n.x+(gan_?0:Math.random()*260-130),40,920)),Math.round(clamp(n.y+(gan_?0:Math.random()*140-70),155,330)),-i*.18)}
      doi('phun')}
  }
  else if(q.st=='lao'){q.x=clamp(q.x+Math.cos(q.goc)*330*dt,40,920);q.y=clamp(q.y+Math.sin(q.goc)*330*dt,160,320);if(q.tg>.7)doi('')}
  else if(q.st=='phun'&&q.tg>.6)doi('');
}
function chieuTrum(dt){
  for(const b of dan){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(mau>0&&Math.hypot(b.x-P.x,b.y-P.y+10)<16){biDanh(12);b.t=9}}
  dan=dan.filter(b=>b.t<4);
  for(const v of vung){v.t+=dt;if(v.t>=1&&!v.no){v.no=1;keuLai(S.no);if(((v.x-P.x)/34)**2+((v.y-P.y+4)/22)**2<1)biDanh(22)}}
  vung=vung.filter(v=>v.t<1.45);
}

// ----- mạng: dùng chung tin vị trí 'p' để không tốn thêm lượt gửi của Supabase -----
guiViTri=function(vx,vy){
  const now=Date.now(), nhom=dong()&&P.map=='dg';
  const lbid=phong&&phong.chu?phong.id:'', xin=phong&&phong.che=='khach'?phong.id:'', lb=lbid?phong.ds:null;
  const cc=cau&&cau.o?[...cau.o,cau.rod,cau.buoc]:0;
  const moi=[''+cc,P.moving,P.face,P.map,Math.round(vx/40),Math.round(vy/40),lbid,xin,lb&&lb.join(),mau<=0].join();
  let cho=moi!=truoc?80:P.moving?180:1000;
  // trong ải đồng đội: đều khoảng 4 lần/giây để không vượt hạn mức
  if(nhom)cho=tran.chu&&!tran.thang||P.moving||moi!=truoc||tran.hit.length||tran.xinBinh||slash!=tran.daGui?230:800;
  if(!san||now-lanGui<cho)return;
  lanGui=now;truoc=moi;
  const p={cat,n:ten,x:Math.round(P.x),y:Math.round(P.y),vx:Math.round(vx),vy:Math.round(vy),map:P.map,face:P.face,moving:P.moving,cau:cc,
    doi:tran?tran.id:'',mau,lbid,lb,xin,chem:nhom?slash:0,hit:null,xinBinh:0,ht:null};
  if(nhom){
    tran.daGui=slash;
    if(tran.chu){
      p.ht={ds:tran.ds,dot:tran.dot,xu:tran.xu,ng:tran.ng,thang:tran.thang,thua:tran.thua,pot:tran.pot,ev:tran.ev,
        q:quai.map(q=>[q.id,q.k,Math.round(q.x),Math.round(q.y),q.hp,q.max,q.st||'',q.chieu??0,+(q.goc||0).toFixed(2),q.phai?1:0])};
      tran.ev=[];
    }else{p.hit=tran.hit;tran.hit=[];p.xinBinh=tran.xinBinh}
  }
  gui('p',p);
};
function nhanTran(h){
  tran.hostAt=Date.now();tran.da[tran.host]=1;
  const cu=quai, coBinh=tran.pot.length;
  quai=h.q.map(([id,k,x,y,hp,max,st,chieu,goc,phai])=>{
    const o=cu.find(q=>q.id==id), q=o||{id,k,x,y,hp};
    if(hp<q.hp)q.trung=performance.now();
    return Object.assign(q,{tx:x,ty:y,hp,max,st,chieu,goc,phai:!!phai});
  });
  if(cu.some(o=>!quai.some(q=>q.id==o.id)))keuLai(S.chet);
  if(h.dot!=tran.dot||!tran.daBao){tran.dot=h.dot;tran.daBao=true;baoDot()}
  h.ev.forEach(phatEv);
  tran.pot=h.pot;tran.xu=h.xu;tran.ng=h.ng;
  if(!coBinh&&h.pot.length)toast(`Rùa Lửa làm rơi ${h.pot.length} bình máu!`);
  if(tran.xinBinh&&h.pot.some(p=>p[0]==tran.xinBinh&&p[3]>=0))tran.xinBinh=0;
  for(const p of h.pot)if(p[3]>=0&&!hoi[p[3]+':'+tran.id]){hoi[p[3]+':'+tran.id]=1;hoi[p[3]]=Date.now()}
  if(h.thang&&!tran.thang){tran.thang=true;thangAi()}
  if(h.thua){thuong();veKhu('Cả đội đã gục, về khu tập hợp')}
}
const nhanCu=nhanViTri;
nhanViTri=function(p){
  const chemTruoc=others[p.cat]?.chem;
  nhanCu(p);
  const o=others[p.cat];
  if(p.chem&&p.chem!=chemTruoc){o.slash=Date.now();if(tran&&p.doi==tran.id)keu()}
  // đội trưởng bấm bắt đầu
  if(phong&&phong.che=='khach'&&p.cat==phong.h&&p.map=='dg'&&p.doi==phong.id&&p.ht&&p.ht.ds.includes(cat))vaoAi(phong.id,p.ht.ds,false,p.cat);
  if(!tran||P.map!='dg')return;
  if(tran.chu){
    if(p.doi!=tran.id||!tran.ds.includes(p.cat))return;
    tran.da[p.cat]=1;
    for(const [id,st,day] of p.hit||[]){const q=quai.find(q=>q.id==id);if(q&&q.hp>0)danhQuai(q,Math.min(60,st),day)}
    if(p.xinBinh)giaoBinh(p.xinBinh,p.cat);
  }else if(p.cat==tran.host){
    if(p.doi==tran.id&&p.ht)nhanTran(p.ht);
    else if(p.doi!=tran.id&&tran.da[tran.host]&&!tran.thang)veKhu('Đội trưởng đã rời, lượt ải kết thúc');
  }
};

// ----- lập đội ở cổng vào ải -----
const sach=t=>String(t??'').replace(/[<>&"]/g,'');
const tenMeo=c=>sach(c==cat?ten:others[c]?.n||'Mèo');
const doiMo=()=>Object.keys(others).map(Number).filter(c=>{const o=others[c];return o.lbid&&o.map=='hub'&&Date.now()-o.at<3500&&o.lb&&o.lb.length<4});
function cuaAi(){
  if(!D().cam)return toast('Nhận kiếm ở Mèo chiến binh trước đã');
  if(!san)return vaoAi(); // chơi ngoại tuyến
  phong={che:'chon'};vePhong();
}
function vePhong(){
  const tieuDe=`<h3 id="doi"><i class="hinh" style="display:inline-block;vertical-align:middle;width:24px;height:24px;background:url(assets/ham_to_doi.png)"></i> `;
  const dsTen=ds=>'<p>'+ds.map((c,i)=>(i?'':'★ ')+tenMeo(c)).join('<br>')+'</p>';
  let h, nut={};
  if(phong.che=='chon'){
    const mo=doiMo();
    h=tieuDe+'Cổng vào ải</h3>'+mo.map(c=>`<button data-n="v${c}">Vào đội của ${tenMeo(c)} (${others[c].lb.length}/4)</button>`).join('')+
      '<button data-n="lap">Lập đội</button><button data-n="le">Đi một mình</button><button data-n="dong">Đóng</button>';
    for(const c of mo)nut['v'+c]=()=>{phong={che:'khach',h:c,id:others[c].lbid};vePhong()};
    nut.lap=()=>{phong={che:'chu',chu:true,id:`${cat}-${Date.now()}`,ds:[cat]};vePhong()};
    nut.le=()=>vaoAi();
  }else if(phong.chu){
    h=tieuDe+`Đội của bạn (${phong.ds.length}/4)</h3>`+dsTen(phong.ds)+
      `<p><small>${phong.ds.length<2?'Chờ bạn bè tới cổng và bấm vào đội.':'Đội trưởng đừng tắt màn hình khi đang đánh.'}</small></p><button data-n="di">Bắt đầu vào ải</button><button data-n="dong">Giải tán</button>`;
    nut.di=()=>vaoAi(phong.id,phong.ds.slice(),true);
  }else{
    const ds=others[phong.h]?.lb||[phong.h];
    h=tieuDe+`Đội của ${tenMeo(phong.h)}</h3>`+dsTen(ds)+`<p><small>${ds.includes(cat)?'Đã vào đội. Chờ đội trưởng bắt đầu.':'Đang xin vào đội...'}</small></p><button data-n="dong">Rời đội</button>`;
  }
  if(h==phong.html&&$('#doi')&&!$('#modal').hidden)return;
  phong.html=h;modal(h);
  nut.dong=()=>{phong=null;modal()};
  all('[data-n]').forEach(b=>b.onclick=()=>nut[b.dataset.n]());
}
setInterval(()=>{
  if(!phong)return;
  // đóng bảng, mở bảng khác hay rời khu tập hợp là rời đội
  if(P.map!='hub'||$('#modal').hidden||!$('#doi')){phong=null;return}
  const now=Date.now();
  if(phong.chu)phong.ds=[cat,...Object.keys(others).map(Number).filter(c=>others[c].xin==phong.id&&now-others[c].at<4000).slice(0,3)];
  else if(phong.che=='khach'){
    const o=others[phong.h];
    if(!o||now-o.at>4000||o.lbid!=phong.id&&o.doi!=phong.id){phong=null;modal();return toast('Đội đã giải tán')}
  }
  vePhong();
},400);

// ----- hình vẽ -----
// ctx.filter rất chậm trên điện thoại: tô trắng / xám một lần rồi dùng lại
const nhoAnh=new Map;
function to(anh,mau){
  if(!anh.width)return anh;
  let m=nhoAnh.get(anh);if(!m)nhoAnh.set(anh,m={});
  if(!m[mau]){const c=m[mau]=document.createElement('canvas');c.width=anh.width;c.height=anh.height;const x=c.getContext('2d');
    x.drawImage(anh,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=mau;x.fillRect(0,0,c.width,c.height)}
  return m[mau];
}
const o=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w,h)};
const tron=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
const bienHam=(t,x,y)=>{g.font='16px Pixel,monospace';g.textAlign='center';o(x-g.measureText(t).width/2-4,y-13,g.measureText(t).width+8,18,'#f5d9a0');g.fillStyle='#4a2c17';g.fillText(t,x,y)};
function veKiem(x,y,goc,id){
  const i=Object.keys(VK).indexOf(id), dai=VK[id][3]/2+6;g.save();g.translate(x,y);g.rotate(goc);
  if(id=='bua')g.drawImage(HA.bua,-12,-dai+4,24,dai);else kh_(HA.vukhi,i,16,64,-6,-dai+4,12,dai);
  g.restore();
}
veChem=function(p){
  const c=p===P?cat:p.cat, id=farms[c]?.dg?.cam;
  if(!id){g.fillStyle='#fff';for(let j=0;j<3;j++)for(let k=0;k<6;k++)g.fillRect(p.x+p.face*(14+k*2+j*5),p.y-24+k*3,3,3);return}
  const t=Math.min(1,(Date.now()-(p===P?slash:p.slash))/180);
  veKiem(p.x+p.face*12,p.y-10,p.face*(-.3+t*2.4),id);
};
function veNhanVat(p,c){
  const guc=P.map=='dg'&&(p===P?mau:p.mau)<=0;
  if(guc){
    g.save();g.translate(p.x,p.y-9);g.rotate(Math.PI/2);
    g.drawImage(to(IM.cats[c],'#777c'),0,0,32,32,-16,-16,32,32);g.restore();
    return kh_(HA.guc,Math.floor(Date.now()/150)%4,32,16,p.x-16,p.y-30);
  }
  drawCat(p,c);const dg=farms[c]?.dg;if(!dg)return;
  if(GIAP[dg.mac])kh_(HA.giap,Object.keys(GIAP).indexOf(dg.mac),16,10,p.x-8,p.y-13);
  if(dg.cam&&Date.now()-(p===P?slash:p.slash||0)>=180)veKiem(p.x+p.face*12,p.y-8,p.face*.5,dg.cam);
  // đồ bậc Hiếm lấp lánh
  if(VK[dg.cam]?.[1]==2||GIAP[dg.mac]?.[1]==2)for(let i=0;i<3;i++){const u=(Date.now()/900+i/3)%1,x=p.x+Math.sin(i*2.6)*16,y=p.y-4-u*26;
    o(x-1,y,3,1,'#fff2a8');o(x,y-1,1,3,'#fff2a8')}
}
function veCong(x,y,t){kh_(HA.cong,Math.floor(t/140)%4,96,96,x-48,y-90)}
function veHam(){
  const t=Date.now(), mw=RONG[P.map], W=cv.width,H=cv.height, z=Math.max(1,Math.round(H/360),Math.ceil(W/mw),Math.ceil(H/360));
  const kh=v=>Math.round(v*z)/z, cx=kh(clamp(P.x-W/z/2,0,mw-W/z)), cy=kh(clamp(P.y-H/z/2,0,360-H/z));
  g.setTransform(z,0,0,z,-cx*z,-cy*z);g.imageSmoothingEnabled=false;
  if(P.map=='dg')g.drawImage(HA.nen,0,0);
  else g.drawImage(HA.hub,0,0);
  if(P.map=='dg'){
    for(const [a,b,w,h] of DUNG_NHAM)kh_(HA.dungnham,Math.floor(t/500)%2,160,72,a-w,b-h,w*2,h*2)
    if(tran&&tran.thang){veCong(900,220,t);bienHam('Về',900,116)}
  }else{
    veCong(...CONG,t);bienHam('Cổng vào ải',CONG[0],CONG[1]-94);
    kh_(HA.ruong,Math.floor(t/220)%4,56,48,RUONG[0]-28,RUONG[1]-44);bienHam('Rương gacha',RUONG[0],RUONG[1]-46);
    const npc={x:MEO_CB[0],y:MEO_CB[1],face:1,moving:false};tron(npc.x,npc.y+3,22,6,'rgba(0,0,0,.35)');kh_(HA.meo_cb,Math.floor(t/200)%6,64,56,npc.x-32,npc.y-49);
    bienHam('Mèo chiến binh',npc.x,npc.y-54);
  }
  if(P.map=='dg'&&tran)for(const [id,x,y,ai] of tran.pot){
    if(ai>=0)continue;
    tron(x,y+2,9,3,'rgba(0,0,0,.35)');g.globalAlpha=tran.nhat?.5:1; // uống rồi thì mờ đi, để dành cho bạn
    kh_(HA.binh_mau,Math.floor(t/180)%4,24,24,x-12,y-19-Math.round(Math.sin(t/250+id)*2));g.globalAlpha=1;
  }
  for(const q of quai){
    if(q.hp<=0)continue;
    const [,,,r]=LOAI[q.k], max=q.max, [w,h]=q.k=='trum'?[96,72]:[48,32];
    let sang_=performance.now()-q.trung<100?'#fffc':'';
    if(q.k!='trum')kh_(sang_?to(HA[q.k],sang_):HA[q.k],Math.floor(t/110)%4,w,h,q.x-w/2,q.y-h/2);
    else{
      const phai=q.st?q.phai:P.x>q.x, k=q.st=='gong'?4:q.st=='phun'?5:q.st=='lao'?Math.floor(t/60)%4:Math.floor(t/170)%4;
      if(q.st=='gong'){
        if(q.chieu==1){g.strokeStyle='rgba(255,80,40,.45)';g.lineWidth=34;g.beginPath();g.moveTo(q.x,q.y+10);g.lineTo(q.x+Math.cos(q.goc)*230,q.y+10+Math.sin(q.goc)*230);g.stroke()}
        if(t/90&1)sang_='#fff7';
      }
      tron(q.x,q.y+32,42,8,'rgba(0,0,0,.35)');
      g.save();g.translate(q.x,q.y);if(phai)g.scale(-1,1);
      if(q.st=='lao')for(const i of [2,1]){g.globalAlpha=.25;kh_(HA.trum,k,96,72,-48+i*22,-40)}
      g.globalAlpha=1;kh_(sang_?to(HA.trum,sang_):HA.trum,k,96,72,-48,-40);g.restore();
    }
    o(q.x-16,q.y-r-9,32,4,'#000');o(q.x-16,q.y-r-9,32*Math.max(0,q.hp)/max,4,'#e33');
  }
  for(const v of vung){
    if(v.t<0)continue;
    if(v.t<1){tron(v.x,v.y,34,20,'rgba(255,60,30,.3)');tron(v.x,v.y,34*v.t,20*v.t,'rgba(255,170,40,.55)');
      kh_(HA.lua,Math.floor(t/90)%4,24,24,v.x-12,v.y-12-(1-v.t)*220)}
    else kh_(HA.no,Math.min(4,(v.t-1)/.09|0),48,48,v.x-36,v.y-44,72,72);
  }
  for(const b of dan)kh_(HA.lua,Math.floor(t/80)%4,24,24,b.x-12,b.y-12);
  const vong=[];
  for(const c in others){const p=others[c];if(p.map==P.map&&t-p.at<3000&&(P.map!='dg'||tran&&p.doi==tran.id))vong.push([p,+c,p.n])}
  vong.push([P,cat,ten]);
  for(const [p,c,n] of vong){
    const m=p===P?mau:p.mau;
    veNhanVat(p,c);veTen(p,n,loi[c]);
    if((p===P?slash:p.slash)&&t-(p===P?slash:p.slash)<180&&!(P.map=='dg'&&m<=0))veChem(p);
    if(dong()&&P.map=='dg'){o(p.x-13,p.y-34,26,4,'#000');o(p.x-12,p.y-33,24*Math.max(0,m)/100,2,'#5fd35a')}
    if(t-hoi[c]<1200)kh_(HA.hoi,Math.floor(t/110)%4,32,40,p.x-16,p.y-40);
  }
  if(P.map=='dg'&&tran){
    g.setTransform(z,0,0,z,0,0);const x=W/z/2-80;o(x-3,9,166,20,'#4a2c17');o(x,12,160,14,'#222');o(x,12,160*Math.max(0,mau)/100,14,'#d8402f');
    g.font='16px Pixel,monospace';g.fillStyle='#fff';g.textAlign='center';g.fillText(`Máu ${Math.max(0,mau)}/100`,x+80,24);
    // máu đồng đội
    tran.ds.filter(c=>c!=cat).forEach((c,i)=>{const p=others[c],m=p&&p.doi==tran.id&&t-p.at<5000?p.mau:null,y=33+i*15;
      o(x+14,y,132,13,'#4a2c17');o(x+16,y+2,128,9,'#222');if(m>0)o(x+16,y+2,128*m/100,9,'#3f9a4a');
      g.fillStyle='#fff';g.fillText(`${tenMeo(c)}${m===null?' · mất kết nối':m<=0?' · gục':''}`,x+80,y+11)});
  }
}
const drawHam=draw;
draw=function(){
  capNhat();
  if(trongHam())return veHam();
  drawHam();
  if(P.map=='lake'){
    kh_(HA.xoay,Math.floor(Date.now()/150)%4,64,48,XOAY[0]-32,XOAY[1]-24);
    if(!hut&&oXoay())bienHam('Bấm Tương tác',XOAY[0],XOAY[1]-64);
  }
};

// ----- tương tác, gacha, trang bị -----
const actHam=act;
act=function(){
  if(hut||busy())return;
  if(P.map=='lake'&&oXoay()&&!cau){hut={t:performance.now()};keuLai(S.xoay);return}
  if(!trongHam())return actHam();
  keuLai(bam);
  if(P.map=='dg'){if(!quai.length&&tran&&tran.thang&&mau>0&&gan([900,220],50))sang('hub',480,220);return}
  if(gan(MEO_CB,55)){
    const moi=!D().vk.go;if(moi){D().vk.go=1;D().cam='go';save()}
    return modal(`<h3>Mèo chiến binh</h3><p>${moi?'Cầm lấy thanh Kiếm gỗ này. Giờ đòn đánh của ngươi là đường kiếm!':'Muốn đồ mạnh hơn thì mở rương. Đổi đồ trong túi, mục Trang bị.'}</p><button onclick="modal()">Đã rõ</button>`);
  }
  if(gan(RUONG,55))return gacha();
  if(gan(CONG,55))return cuaAi();
};
function gacha(kq=''){
  modal(`<h3>${bieuTuong('ngoc',0,24,24).replace('zoom:2','zoom:1;display:inline-block')} Rương gacha · ${D().ngoc||0} Ngọc Rùa Lửa</h3><p>Thường 70% · Tốt 25% · Hiếm 5%<br>Trùng đồ được hoàn 20 xu</p><p>${kq}</p><button id="mo" ${D().ngoc>0?'':'disabled'}>Mở rương (1 ngọc)</button><button id="x">Đóng</button>`);
  $('#x').onclick=()=>modal();
  $('#mo').onclick=()=>{
    if(!(D().ngoc>0))return;D().ngoc--;
    const r=Math.random(), bac=r<.05?2:r<.3?1:0;
    const ds=[...Object.keys(VK).filter(k=>k!='go').map(k=>['vk',k,VK[k]]),...Object.keys(GIAP).map(k=>['giap',k,GIAP[k]])].filter(x=>x[2][1]==bac);
    const [loai,k,v]=ds[Math.random()*ds.length|0], trung=D()[loai][k];
    if(trung)me.xu+=20;else D()[loai][k]=1;
    keuLai(S.ruong);save();gacha(`<b style="color:${BAC[bac][1]}">[${BAC[bac][0]}] ${v[0]}</b>${trung?' (trùng, +20 xu)':''}`);
  };
}
const TAB=['Đồ câu','Kho','Sổ cá','Phụ kiện','Trang bị'];
const bangCu=bang;
bang=function(title,tabs,tab,rows,chon){bangCu(title,tabs[0]=='Đồ câu'?TAB:tabs,tab,rows,chon)};
const bieuTuong=(ten,i,w,h)=>`<i class="hinh" style="background:url(assets/ham_${ten}.png) -${i*w}px 0;width:${w}px;height:${h}px;zoom:${48/Math.max(w,h)}"></i>`;
const tuiCu=tui;
tui=function(tab=0){
  if(tab!=4)return tuiCu(tab);
  const hang=(loai,bo,slot,phu)=>Object.keys(D()[loai]).map(k=>{const v=bo[k],dang=D()[slot]==k;
    return [loai=='vk'?k=='bua'?bieuTuong('bua',0,32,64):bieuTuong('vukhi',Object.keys(VK).indexOf(k),16,64):bieuTuong('giap',Object.keys(GIAP).indexOf(k),16,10),v[0],`${BAC[v[1]][0]} · ${phu(v)}`,dang?'Tháo':'Dùng',()=>{D()[slot]=dang?'':k;save();tui(4)}]});
  const rows=[...hang('vk',VK,'cam',v=>`sát thương ${v[2]}`),...hang('giap',GIAP,'mac',v=>`giảm ${v[2]}% sát thương`)];
  bang('Túi đồ',TAB,4,rows.length?rows:[['','Trống','Xuống đáy hồ gặp Mèo chiến binh']],tui);
};
const mapHam=$('#map').onclick;
$('#map').onclick=()=>hut?0:trongHam()?menu(dong()&&tran.chu&&!tran.thang?'Bạn là đội trưởng, rời là cả đội phải dừng. Rời?':'Rời hầm về hồ Gươm?',[['Đồng ý',()=>{modal();sang('lake',1120,1140)}]],'Ở lại'):mapHam();

// bấm ngay khi chạm, nên vừa giữ cần di chuyển vừa đánh hoặc tương tác được
for(const id of ['#atk','#use','#water']){
  // nút Tương tác phải gọi act mới nhất (đã gồm xoáy nước, NPC, rương, cổng)
  const b=$(id), goc=b.onclick;
  // trong ải, đòn đánh đi kèm tin vị trí nên không gửi tin riêng
  const f=id=='#use'?()=>act():id=='#atk'?()=>{if(P.map!='dg')return goc();if(busy()||mau<=0||Date.now()-slash<220)return;slash=Date.now();keu()}:goc;
  b.onclick=null;
  b.onpointerdown=e=>{e.preventDefault();f()};
}
