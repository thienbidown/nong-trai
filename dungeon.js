// ===== DUNGEON (nạp sau phu_kien.js) =====
const XOAY=[1120,1192], MEO_CB=[200,190], RUONG=[320,130], CONG=[540,180], RONG={hub:840,dg:960};
const BAC=[['Thường','#8a7f76'],['Tốt','#2f7fc4'],['Hiếm','#c98a12']];
const VK={ // tên, bậc, sát thương, tầm, hồi (ms), màu
  go:['Kiếm gỗ',0,10,42,300,'#b07a45'],sat:['Kiếm sắt',0,16,44,300,'#cfd6dc'],giao:['Giáo tre',0,14,62,350,'#8fb84a'],
  bac:['Kiếm bạc',1,24,48,280,'#eef6ff'],bua:['Búa đá',1,38,44,600,'#9a948e'],thien:['Kiếm Thuận Thiên',2,50,58,260,'#ffd84a']};
const GIAP={ // tên, bậc, % giảm sát thương, màu
  vai:['Áo vải',0,10,'#5b79a8'],tre:['Giáp tre',0,20,'#8fb84a'],sat:['Giáp sắt',1,35,'#aab4bd'],rua:['Giáp mai rùa',2,55,'#3f8a4f']};
const D=()=>me.dg||(me.dg={vk:{},giap:{},cam:'',mac:''});
const trongHam=()=>P.map=='hub'||P.map=='dg';
const gan=(a,r)=>Math.hypot(P.x-a[0],P.y-a[1])<r;
// cả đoạn cầu phía dưới tính là gần xoáy, ở đó không câu cá
const oXoay=()=>Math.abs(P.x-XOAY[0])<60&&P.y>990&&P.y<1220;
const DUNG_NHAM=[[250,230,70,34],[520,170,60,28],[700,270,80,34]]; // x,y, bán kính ngang, dọc

// ảnh và âm thanh của hầm: assets/ham_*
const HA={};for(const n of ['doi','cua','trum','ruong','cong','xoay','dungnham','cau','vukhi','giap','ngoc','meo_cb','nen','lua','no','hub'])HA[n]=img('ham_'+n);
const S={};for(const n of ['chem','trung','dau','chet','ruong','xoay','cong','thang','thua','phun','lao','no'])S[n]=snd(`ham_${n}.wav`,.6);
const kh_=(a,i,w,h,x,y,W=w,Hh=h)=>g.drawImage(a,i*w,0,w,h,x,y,W,Hh);

// cầu từ đảo Tháp Rùa xuống xoáy nước, vẽ thẳng vào ảnh bản đồ
function veCau(){
  const c=document.createElement('canvas');c.width=2240;c.height=1600;const x=c.getContext('2d');x.drawImage(IM.lake,0,0);
  x.drawImage(HA.cau,1092,914);
  IM.lake=c;
}
Promise.all([IM.lake,HA.cau].map(a=>a.decode())).then(veCau);

const walkCu=walk;
walk=function(x,y){
  if(P.map=='lake'&&x>1102&&x<1138&&y>880&&y<1166)return true;
  if(!trongHam())return walkCu(x,y);
  if(P.map=='hub')return ((x-420)/272)**4+((y-188)/126)**4<1; // trên mặt đảo
  return x>20&&x<RONG[P.map]-20&&y>(P.map=='dg'?142:96)&&y<340&&!(P.map=='dg'&&DUNG_NHAM.some(([a,b,w,h])=>((x-a)/w)**2+((y-b)/h)**2<1));
};
function sang(map,x,y){P.map=map;P.x=x;P.y=y;quai=[];dan=[];vung=[];keuLai(mapKeu)}

// ----- chiến đấu -----
let mau=100, quai=[], dot=0, hut=null, truocT=0, chemCu=0, danhCu=0, dauCu=0;
const LOAI={doi:[24,70,8,12,'#7a2f55'],cua:[45,42,14,15,'#e0602c'],trum:[450,34,20,38,'#3f8a4f']}; // máu, tốc độ, sát thương, cỡ, màu
const DOT=[['doi','doi','doi','doi'],['doi','cua','doi','cua','cua'],['trum','doi','doi']];
function raDot(){
  quai=DOT[dot].map((k,i)=>({k,x:820-(i%2)*90,y:160+i*45%170,hp:LOAI[k][0]}));
  toast(dot==2?'Rùa Lửa xuất hiện!':`Đợt ${dot+1}/3`);
}
function vaoAi(){
  if(!D().cam)return toast('Nhận kiếm ở Mèo chiến binh trước đã');
  sang('dg',260,175);keuLai(S.cong);mau=100;dot=0;raDot();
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
  if(P.map!='dg'||busy())return;
  const w=VK[D().cam];
  if(moiChem&&w&&now-danhCu>=w[4]){
    danhCu=now;keuLai(S.chem);
    for(const q of quai){const dx=(q.x-P.x)*P.face, r=LOAI[q.k][3];
      if(dx>-16&&dx<w[3]+r&&Math.abs(q.y-P.y+8)<26+r){q.hp-=w[2];q.x+=P.face*(q.k=='trum'?4:18);q.trung=now;keuLai(S.trung)}}
    for(const q of quai)if(q.hp<=0){me.xu+=q.k=='trum'?80:4;if(q.k=='trum'){D().ngoc=(D().ngoc||0)+2;toast('Trùm rơi 2 Ngọc Rùa Lửa!')}}
    const n=quai.length;quai=quai.filter(q=>q.hp>0);
    if(n>quai.length){keuLai(S.chet);save();if(!quai.length){if(++dot<3)raDot();else keuLai(S.thang),toast('Thắng rồi, +2 Ngọc Rùa Lửa! Vào cổng bên phải để về')}}
  }
  for(const q of quai){
    const [,v,st,r]=LOAI[q.k], d=Math.hypot(P.x-q.x,P.y-8-q.y)||1;
    if(q.k=='trum')trumAI(q,dt);else{q.x+=(P.x-q.x)/d*v*dt;q.y+=(P.y-8-q.y)/d*v*dt}
    if(d<r+8&&now-dauCu>800){dauCu=now;keuLai(S.dau);mau-=Math.round(st*(1-(GIAP[D().mac]?.[2]||0)/100))}
  }
  chieuTrum(dt);
  if(mau<=0){sang('hub',380,260);keuLai(S.thua);toast('Bạn đã gục, được đưa về khu tập hợp')}
}

// ----- chiêu của Rùa Lửa: phun cầu lửa, lao tới, mưa thiên thạch -----
let dan=[], vung=[];
const biDanh=st=>{mau-=Math.round(st*(1-(GIAP[D().mac]?.[2]||0)/100));keuLai(S.dau)};
function trumAI(q,dt){
  const nhanh=q.hp<225?1.4:1, dx=P.x-q.x, dy=P.y-8-q.y, d=Math.hypot(dx,dy)||1;
  q.tg=(q.tg||0)+dt*nhanh;
  const doi=st=>{q.st=st;q.tg=0};
  if(!q.st){q.x+=dx/d*34*nhanh*dt;q.y+=dy/d*34*nhanh*dt;
    if(q.tg>2){q.chieu=((q.chieu??-1)+1)%3;q.goc=Math.atan2(dy,dx);q.phai=dx>0;doi('gong')}}
  else if(q.st=='gong'&&q.tg>.8){
    if(q.chieu==0){for(let i=-2;i<=2;i++){const a=Math.atan2(dy,dx)+i*.3;dan.push({x:q.x+(q.phai?34:-34),y:q.y,vx:Math.cos(a)*150,vy:Math.sin(a)*150,t:0})}keuLai(S.phun);doi('phun')}
    else if(q.chieu==1){keuLai(S.lao);doi('lao')}
    else{for(let i=0;i<6;i++)vung.push({x:clamp(P.x+(i?Math.random()*260-130:0),40,920),y:clamp(P.y+(i?Math.random()*140-70:0),155,330),t:-i*.18});doi('phun')}
  }
  else if(q.st=='lao'){q.x=clamp(q.x+Math.cos(q.goc)*330*dt,40,920);q.y=clamp(q.y+Math.sin(q.goc)*330*dt,160,320);if(q.tg>.7)doi('')}
  else if(q.st=='phun'&&q.tg>.6)doi('');
}
function chieuTrum(dt){
  for(const b of dan){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(Math.hypot(b.x-P.x,b.y-P.y+10)<16){biDanh(12);b.t=9}}
  dan=dan.filter(b=>b.t<4);
  for(const v of vung){v.t+=dt;if(v.t>=1&&!v.no){v.no=1;keuLai(S.no);if(((v.x-P.x)/34)**2+((v.y-P.y+4)/22)**2<1)biDanh(22)}}
  vung=vung.filter(v=>v.t<1.45);
}

// ----- hình vẽ -----
const o=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w,h)};
const tron=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
const bienHam=(t,x,y)=>{g.font='16px Pixel,monospace';g.textAlign='center';o(x-g.measureText(t).width/2-4,y-13,g.measureText(t).width+8,18,'#f5d9a0');g.fillStyle='#4a2c17';g.fillText(t,x,y)};
function veKiem(x,y,goc,id){
  const i=Object.keys(VK).indexOf(id), dai=VK[id][3]/2+6;g.save();g.translate(x,y);g.rotate(goc);
  kh_(HA.vukhi,i,16,64,-6,-dai+4,12,dai);g.restore();
}
veChem=function(p){
  const c=p===P?cat:p.cat, id=farms[c]?.dg?.cam;
  if(!id){g.fillStyle='#fff';for(let j=0;j<3;j++)for(let k=0;k<6;k++)g.fillRect(p.x+p.face*(14+k*2+j*5),p.y-24+k*3,3,3);return}
  const t=Math.min(1,(Date.now()-(p===P?slash:p.slash))/180);
  veKiem(p.x+p.face*12,p.y-10,p.face*(-.3+t*2.4),id);
};
function veNhanVat(p,c){
  drawCat(p,c);const dg=farms[c]?.dg;if(!dg)return;
  if(GIAP[dg.mac])kh_(HA.giap,Object.keys(GIAP).indexOf(dg.mac),16,10,p.x-8,p.y-13);
  if(dg.cam&&Date.now()-(p===P?slash:p.slash||0)>=180)veKiem(p.x+p.face*12,p.y-8,p.face*.5,dg.cam);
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
    if(!quai.length){veCong(900,220,t);bienHam('Về',900,116)}
  }else{
    veCong(...CONG,t);bienHam('Cổng vào ải',CONG[0],CONG[1]-94);
    kh_(HA.ruong,Math.floor(t/220)%4,56,48,RUONG[0]-28,RUONG[1]-44);bienHam('Rương gacha',RUONG[0],RUONG[1]-46);
    const npc={x:MEO_CB[0],y:MEO_CB[1],face:1,moving:false};tron(npc.x,npc.y+3,22,6,'rgba(0,0,0,.35)');kh_(HA.meo_cb,Math.floor(t/200)%6,64,56,npc.x-32,npc.y-49);
    bienHam('Mèo chiến binh',npc.x,npc.y-54);
  }
  for(const q of quai){
    const [max,,,r]=LOAI[q.k], [w,h]=q.k=='trum'?[96,72]:[48,32];
    g.filter=performance.now()-q.trung<100?'brightness(3)':'none';
    if(q.k!='trum')kh_(HA[q.k],Math.floor(t/110)%4,w,h,q.x-w/2,q.y-h/2);
    else{
      const phai=q.st?q.phai:P.x>q.x, k=q.st=='gong'?4:q.st=='phun'?5:q.st=='lao'?Math.floor(t/60)%4:Math.floor(t/170)%4;
      if(q.st=='gong'){
        if(q.chieu==1){g.strokeStyle='rgba(255,80,40,.45)';g.lineWidth=34;g.beginPath();g.moveTo(q.x,q.y+10);g.lineTo(q.x+Math.cos(q.goc)*230,q.y+10+Math.sin(q.goc)*230);g.stroke()}
        if(t/90&1)g.filter='brightness(1.8)';
      }
      tron(q.x,q.y+32,42,8,'rgba(0,0,0,.35)');
      g.save();g.translate(q.x,q.y);if(phai)g.scale(-1,1);
      if(q.st=='lao')for(const i of [2,1]){g.globalAlpha=.25;kh_(HA.trum,k,96,72,-48+i*22,-40)}
      g.globalAlpha=1;kh_(HA.trum,k,96,72,-48,-40);g.restore();
    }
    g.filter='none';
    o(q.x-16,q.y-r-9,32,4,'#000');o(q.x-16,q.y-r-9,32*Math.max(0,q.hp)/max,4,'#e33');
  }
  for(const v of vung){
    if(v.t<0)continue;
    if(v.t<1){tron(v.x,v.y,34,20,'rgba(255,60,30,.3)');tron(v.x,v.y,34*v.t,20*v.t,'rgba(255,170,40,.55)');
      kh_(HA.lua,Math.floor(t/90)%4,24,24,v.x-12,v.y-12-(1-v.t)*220)}
    else kh_(HA.no,Math.min(4,(v.t-1)/.09|0),48,48,v.x-36,v.y-44,72,72);
  }
  for(const b of dan)kh_(HA.lua,Math.floor(t/80)%4,24,24,b.x-12,b.y-12);
  for(const c in others){const p=others[c];if(p.map==P.map&&t-p.at<3000){veNhanVat(p,c);veTen(p,p.n,loi[c]);if(t-p.slash<180)veChem(p)}}
  veNhanVat(P,cat);veTen(P,ten,loi[cat]);if(t-slash<180)veChem(P);
  if(P.map=='dg'){g.setTransform(z,0,0,z,0,0);const x=W/z/2-80;o(x-3,9,166,20,'#4a2c17');o(x,12,160,14,'#222');o(x,12,160*Math.max(0,mau)/100,14,'#d8402f');
    g.fillStyle='#fff';g.textAlign='center';g.fillText(`Máu ${Math.max(0,mau)}/100`,x+80,24)}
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
  if(P.map=='dg'){if(!quai.length&&gan([900,220],50))sang('hub',480,220);return}
  if(gan(MEO_CB,55)){
    const moi=!D().vk.go;if(moi){D().vk.go=1;D().cam='go';save()}
    return modal(`<h3>Mèo chiến binh</h3><p>${moi?'Cầm lấy thanh Kiếm gỗ này. Giờ đòn đánh của ngươi là đường kiếm!':'Muốn đồ mạnh hơn thì mở rương. Đổi đồ trong túi, mục Trang bị.'}</p><button onclick="modal()">Đã rõ</button>`);
  }
  if(gan(RUONG,55))return gacha();
  if(gan(CONG,55))return vaoAi();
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
    return [loai=='vk'?bieuTuong('vukhi',Object.keys(VK).indexOf(k),16,64):bieuTuong('giap',Object.keys(GIAP).indexOf(k),16,10),v[0],`${BAC[v[1]][0]} · ${phu(v)}`,dang?'Tháo':'Dùng',()=>{D()[slot]=dang?'':k;save();tui(4)}]});
  const rows=[...hang('vk',VK,'cam',v=>`sát thương ${v[2]}`),...hang('giap',GIAP,'mac',v=>`giảm ${v[2]}% sát thương`)];
  bang('Túi đồ',TAB,4,rows.length?rows:[['','Trống','Xuống đáy hồ gặp Mèo chiến binh']],tui);
};
const mapHam=$('#map').onclick;
$('#map').onclick=()=>hut?0:trongHam()?menu('Rời hầm về hồ Gươm?',[['Đồng ý',()=>{modal();sang('lake',1120,1140)}]],'Ở lại'):mapHam();

// bấm ngay khi chạm, nên vừa giữ cần di chuyển vừa đánh hoặc tương tác được
for(const id of ['#atk','#use','#water']){
  // nút Tương tác phải gọi act mới nhất (đã gồm xoáy nước, NPC, rương, cổng)
  const b=$(id), f=id=='#use'?()=>act():b.onclick;b.onclick=null;
  b.onpointerdown=e=>{e.preventDefault();f()};
}
