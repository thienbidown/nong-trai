// ===== CÂU CÁ (nạp sau game.js) =====
const NPC=[1012,800];
const CA=[ // tên, tỉ lệ, giá, tốc độ cá, giây đổi hướng, tụt thanh/giây, màu
 ['Cá rô',43,6,38,1.3,.12,'#7a8f4a'],['Cá chép',33,12,52,1.1,.13,'#d98a4a'],['Cá trắm',18,30,70,.95,.14,'#6c7f95'],
 ['Cá chép vàng',5,80,90,.75,.16,'#f4c430'],['Rùa Hồ Gươm',1,0,100,.7,.16,'#4f8a4b']];
const CAN=[['Cần gỗ',0,30,1,'#8a5a2b','được tặng'],['Cần trúc',200,37,1,'#7fae3a','vùng xanh rộng hơn'],
 ['Cần carbon',1000,44,.7,'#4a5568','rộng hơn, cá đớp nhanh'],['Cần vàng',2500,52,.7,'#f4c430','rộng nhất, đớp nhanh, cá +10% giá']];
const MOI=[['Mồi giun',3,1,1,1,'#d9707a','mồi cơ bản'],['Mồi tổng hợp',5,1.5,.8,1,'#8a6fd1','cá hiếm ×1.5, đớp nhanh 20%'],
 ['Mồi tôm',8,3,1,1,'#ff8a5c','cá hiếm ×3'],['Mồi hoá học',12,6,1,.9,'#6ee06e','cá hiếm ×6, giá cá -10%']];
const F=()=>me.f||(me.f={rod:-1,co:[0,0,0,0],bait:-1,moi:[0,0,0,0],bag:{},so:[0,0,0,0,0]});

// --- hình ảnh trong assets/ ---
const hinh=n=>`<img class="hinh" src="assets/${n}.png">`;
const hCa=i=>hinh('cc_ca'+i), hCan=i=>hinh('cc_can'+i), hMoi=i=>hinh('cc_moi'+i);
const A={};for(const n of ['khung','ca0','ca1','ca2','ca3','ca4','non','phao','bao'])A[n]=img('cc_'+n);
document.head.insertAdjacentHTML('beforeend','<style>#modal .hang{border-bottom:2px dashed #c8955a;padding:4px 0}.hang img.hinh{background:#ffe9b8;border:3px solid #8a5a2b}</style>');
function bang(title,tabs,tab,rows,chon){
  const cuon=$('#modal').scrollTop;
  modal(`<h3>${title}</h3><div class="tab">${tabs.map((t,i)=>`<button data-t="${i}" class="${i==tab?'chon':''}">${t}</button>`).join('')}</div>`+
    rows.map(([h,ten,phu,nut,,off],i)=>`<div class="hang">${h}<span>${ten}<br><small>${phu}</small></span>${nut?`<button data-i="${i}" ${off?'disabled':''}>${nut}</button>`:''}</div>`).join('')+'<button id="x">Đóng</button>');
  $('#modal').scrollTop=cuon;
  all('[data-t]').forEach(b=>b.onclick=()=>chon(+b.dataset.t));
  all('[data-i]').forEach(b=>b.onclick=rows[b.dataset.i][4]);
  $('#x').onclick=()=>modal();
}
const hangCa=ban=>Object.entries(F().bag).map(([k,n])=>{const [i,gia]=k.split('_').map(Number);
  return [hCa(i),CA[i][0],`có ${n} · ${gia} xu/con`,ban&&`+${n*gia} xu`,()=>{me.xu+=n*gia;delete F().bag[k];keuLai(xuKeu);save();tiem(1)}]});
function tiem(tab=0){
  const f=F(), mua=(gia,lam)=>()=>{me.xu-=gia;lam();keuLai(xuKeu);save();tiem(0)};
  const rows=tab?hangCa(true):[
    ...CAN.slice(1).map((c,j)=>{const i=j+1;return [hCan(i),c[0],c[5],f.co[i]?'Đã có':`${c[1]} xu`,mua(c[1],()=>{f.co[i]=1;f.rod=i}),f.co[i]||me.xu<c[1]]}),
    ...MOI.map((m,i)=>[hMoi(i),m[0],`${m[6]} · có ${f.moi[i]}`,`${m[1]} xu`,mua(m[1],()=>{f.moi[i]++;if(f.bait<0)f.bait=i}),me.xu<m[1]])];
  if(tab&&!rows.length)rows.push(['','Chưa có cá để bán','Ra mép nước mà câu nhé']);
  bang(`Mèo ngư dân · ${me.xu} xu`,['Mua','Bán'],tab,rows,tiem);
}
function huongDan(){
  const f=F();if(!f.co[0]){f.co[0]=1;f.rod=0;save()}
  modal('<h3>Mèo ngư dân</h3><p>Tặng bạn cần gỗ! Mua mồi rồi đứng sát mép nước, bấm Tương tác để thả cần. Thấy "!" thì bấm ngay trong 1 giây. Sau đó GIỮ để vùng xanh đi lên, THẢ để đi xuống, ôm lấy con cá tới khi đầy thanh. Đang chờ cá, bấm Tấn công để thu cần. Câu đủ 5 loại, ta tặng nón lá.</p><button id="s">Mua bán cá</button><button id="x">Đóng</button>');
  $('#s').onclick=()=>tiem();$('#x').onclick=()=>modal();
}
function tui(tab=0){
  const f=F(), dung=(k,i)=>()=>{f[k]=i;save();tui(tab)};
  const rows=[
    ()=>[...CAN.map((c,i)=>f.co[i]&&[hCan(i),c[0],c[5],f.rod==i?'Đang dùng':'Dùng',dung('rod',i),f.rod==i]),
      ...MOI.map((m,i)=>f.moi[i]&&[hMoi(i),m[0],`còn ${f.moi[i]}`,f.bait==i?'Bỏ ra':'Dùng',dung('bait',f.bait==i?-1:i)])].filter(Boolean),
    ()=>[...hangCa(false),...SEEDS.map((s,t)=>me.items[t]>0&&[hinhCay(t,3),hoa(s.n),`có ${me.items[t]} cái`]),
      ...SEEDS.map((s,t)=>me.seeds[t]>0&&[hinhHat(t),`Hạt ${s.n}`,`có ${me.seeds[t]} hạt`])].filter(Boolean),
    ()=>[...CA.map((c,i)=>[f.so[i]?hCa(i):hinh('cc_ca'+i).replace('class','style="filter:brightness(0) opacity(.35)" class'),f.so[i]?c[0]:'???',`${CA[i][1]}% · ${i<4?CA[i][2]+' xu':'thả lại, +200 xu'} · ${f.so[i]?'đã câu '+f.so[i]:'chưa câu được'}`]),
      ['','Phần thưởng',f.non?'Đã nhận nón lá':'Đủ cả 5 loại, gồm Cụ Rùa, được nón lá']],
    hangPK][tab]();
  if(!rows.length)rows.push(['','Trống',tab==3?'Mua ở tiệm phụ kiện bên phố':tab==1?'Chưa có rau, hạt hay cá':'Gặp mèo ngư dân ở Tháp Rùa']);
  bang(tab==2?`Sổ cá · ${f.so.filter(Boolean).length}/${CA.length} loại`:'Túi đồ',['Đồ câu','Kho','Sổ cá','Phụ kiện'],tab,rows,tui);
}

// --- tìm mặt nước quanh mèo ---
let mapData;
function nuoc(){
  if(!mapData){const c=document.createElement('canvas');c.width=2240;c.height=1600;const x=c.getContext('2d');x.drawImage(IM.lake,0,0);mapData=x.getImageData(0,0,2240,1600).data}
  for(const [dx,dy] of [[P.face,0],[0,1],[0,-1],[-P.face,0]])for(let d=34;d<=64;d+=6){
    const x=Math.round(P.x+dx*d),y=Math.round(P.y+dy*d),i=(y*2240+x)*4;
    if(!walk(x,y)&&Math.abs(mapData[i]-63)+Math.abs(mapData[i+1]-131)+Math.abs(mapData[i+2]-134)<45)return [x,y];
  }
}
// --- âm thanh câu cá ---
const AC={};for(const n of ['quang','can','duoc','song','rua'])AC[n]=snd(`cc_${n}.wav`,.6);
const quay=snd('cc_quay.wav',.35,true);
const tiengQuay=bat=>{if(!bat)quay.pause();else if(quay.paused)phat(quay)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)quay.pause()});
// --- thả cần, chờ, giật ---
let cau=null, giu=false;
function tha_can(o){
  const f=F();if(f.rod<0)return toast('Gặp mèo ngư dân ở Tháp Rùa để nhận cần');
  let m=f.bait;if(m<0||!f.moi[m])return toast('Chưa có mồi: mua ở mèo ngư dân hoặc gắn mồi trong túi đồ');
  f.moi[m]--;save();keuLai(AC.quang);
  cau={o,m,rod:f.rod,buoc:'cho',t:Date.now()+(3000+Math.random()*4000)*CAN[f.rod][3]*MOI[m][3]};
}
function chonCa(m){
  const w=CA.map((c,i)=>c[1]*(i>1&&m>=0?MOI[m][2]:1));let r=Math.random()*w.reduce((a,b)=>a+b);
  return w.findIndex(v=>(r-=v)<0);
}
const actCu=act;
act=function(){
  if(cau){
    if(cau.buoc=='can'){const i=chonCa(cau.m);Object.assign(cau,{buoc:'keo',i,y:0,v:0,ca:10,dich:60,doi:0,he:1,p:.3,last:performance.now()});giu=false;moKhung();requestAnimationFrame(keoCa)}
    return;
  }
  if(!busy()&&P.map=='lake'){
    if(Math.hypot(P.x-NPC[0],P.y-NPC[1])<55){keuLai(bam);return F().co[0]?tiem():huongDan()}
    if(near()<0&&Math.hypot(P.x-SHOP[0],P.y-SHOP[1])>=75){const o=nuoc();if(o){keuLai(bam);return tha_can(o)}}
  }
  actCu();
};
$('#use').onclick=act;
// --- khung trò chơi kéo cá ---
let kh,k;
function moKhung(){
  kh=document.createElement('canvas');kh.width=200;kh.height=160;
  kh.style.cssText='position:fixed;inset:0;width:100%;height:100%;object-fit:contain;background:#0006;z-index:3;touch-action:none';
  kh.onpointerdown=()=>giu=true;document.body.append(kh);k=kh.getContext('2d');k.imageSmoothingEnabled=false;
}
addEventListener('pointerup',()=>giu=false);addEventListener('pointercancel',()=>giu=false);
addEventListener('keydown',e=>{if(e.key==' ')giu=true});addEventListener('keyup',e=>{if(e.key==' ')giu=false});
const o_=(x,y,w,h,c)=>{k.fillStyle=c;k.fillRect(x|0,y|0,w,h)};
const chu=(t,y)=>{k.font='16px Pixel,monospace';k.textAlign='center';k.fillStyle='#fff';k.fillText(t,100,y)};
function keoCa(t){
  const c=cau,dt=Math.max(0,Math.min(.05,(t-c.last)/1000));c.last=t;joy.x=joy.y=0;for(const n in keys)keys[n]=0;
  const [,, ,vc,doi,tut]=CA[c.i], h=CAN[c.rod][2], H=130;
  c.v+=(giu?300:-300)*dt;c.v*=1-2*dt;c.y+=c.v*dt;
  if(c.y<0){c.y=0;c.v*=-.3}if(c.y>H-h){c.y=H-h;c.v=0}
  if((c.doi-=dt)<0){c.doi=doi*(.6+Math.random()*.8);c.dich=Math.random()*(H-10);c.he=c.i>1&&Math.random()<.25?1.6:1}
  c.ca+=Math.sign(c.dich-c.ca)*Math.min(vc*c.he*dt,Math.abs(c.dich-c.ca));
  const trung=c.ca+5>=c.y&&c.ca+5<=c.y+h;c.p+=(trung?.18:-tut)*dt;
  k.clearRect(0,0,200,160);k.drawImage(A.khung,0,0);
  const by=145-c.y-h;o_(79,by,28,h,trung?'#b6f56acc':'#6fbf4a99');o_(79,by,28,2,'#eaffc0');o_(79,by+h-2,28,2,'#3f7a2a');
  const rung=trung?Math.sin(t/50):0;k.drawImage(A['ca'+c.i],81+rung,133-c.ca);
  const cao=Math.max(0,H*c.p)|0;o_(115,145-cao,10,cao,c.p<.3?'#e0483a':c.p<.65?'#f4b030':'#6fce45');o_(116,145-cao,2,cao,'#fff6');
  k.fillStyle='#4a2c17';k.font='16px Pixel,monospace';k.textAlign='center';k.fillText('GIỮ',54,80);k.fillText('↑',54,96);k.fillText(Math.min(100,c.p*100|0)+'%',145,84);
  tiengQuay(giu&&c.p>0&&c.p<1);
  if(c.p>=1)return duoc(c);
  if(c.p<=0){kh.remove();cau=null;keuLai(AC.song);return toast('Cá sổng mất rồi!')}
  requestAnimationFrame(keoCa);
}
function duoc(c){
  const f=F(),i=c.i;f.so[i]++;let tin;
  if(i<4){const gia=Math.round(CA[i][2]*(c.rod==3?1.1:1)*(c.m<0?1:MOI[c.m][4])),key=i+'_'+gia;
    f.bag[key]=(f.bag[key]||0)+1;tin=`Câu được ${CA[i][0]} (${gia} xu)`}
  else{me.xu+=200;f.danhHieu=1}
  if(!f.non&&f.so.every(Boolean)){f.non=1;tin=(tin?tin+'. ':'')+'Đủ bộ, được tặng nón lá!'}
  save();cau=null;keuLai(i<4?AC.duoc:AC.rua);
  if(i<4){kh.remove();return toast(tin)}
  cuRua();
}
function cuRua(){
  const rua=A.ca4;const t0=performance.now();cau={buoc:'xem'};
  const ve=t=>{const s=(t-t0)/1000,y=Math.max(45,160-s*70);k.clearRect(0,0,200,160);o_(0,0,200,160,'#1d4a52');
    for(let j=0;j<12;j++)o_(100+Math.cos(j*.52+s)*70,70+Math.sin(j*.52+s)*50,3,3,'#ffe27a');
    k.drawImage(rua,52,y,96,96);o_(0,125,200,35,'#3f8386');
    if(s>1.6)for(let j=0;j<20;j++){const yy=(s*60+j*23)%125;o_(12+j*37%176,yy,6,6,'#f4c430');o_(14+j*37%176,yy+2,2,2,'#fff2a8')}
    if(s>1.6){chu('Cụ Rùa ban 200 xu!',20);chu('Bạn đã thả cụ về hồ',142);chu('Danh hiệu: Bạn của Cụ Rùa',156)}
    if(s<5)requestAnimationFrame(ve);else{kh.remove();cau=null}};
  requestAnimationFrame(ve);
}
// --- vẽ thêm lên bản đồ ---
const npcImg=img('meo_ngu_dan');
function nonLa(p,c,lift=0){
  const f=farms[c]&&farms[c].f;if(!f)return;
  if(f.danhHieu){g.font='16px Pixel,monospace';g.textAlign='center';g.fillStyle='#ffe27a';g.fillText('★ Bạn của Cụ Rùa',p.x,p.y-46-lift)}
}
const drawCu=draw;
draw=function(){
  drawCu();
  if(P.map=='lake'){
    g.drawImage(npcImg,(Math.floor(Date.now()/260)%6)*48,0,48,40,NPC[0]-24,NPC[1]-34,48,40);
    veTen({x:NPC[0],y:NPC[1]-4},'Mèo ngư dân');
  }
  for(const c in others){const o=others[c];if(o.map==P.map&&Date.now()-o.at<3000)nonLa(o,c);if(P.map=='lake'&&o.cau)veDay(o,...o.cau)}
  if(!ride)nonLa(P,cat);
  if(!cau||!cau.o)return;
  if(cau.buoc=='cho'&&P.map!='lake'){cau=null;return}
  const now=Date.now();
  if(cau.buoc=='cho'&&now>=cau.t){cau.buoc='can';cau.t=now+1000;keuLai(AC.can)}
  else if(cau.buoc=='can'&&now>cau.t){cau=null;keuLai(AC.song);return toast('Chậm mất rồi, cá đi mất!')}
  veDay(P,...cau.o,cau.rod,cau.buoc);
};
function veDay(p,x,y,rod,buoc){
  const now=Date.now(), nhun=buoc=='can'?3:(now/400&1);
  g.strokeStyle='#fff';g.lineWidth=1;g.beginPath();g.moveTo(p.x+p.face*10,p.y-28);g.lineTo(x,y+nhun);g.stroke();
  g.strokeStyle=CAN[rod][4];g.lineWidth=2;g.beginPath();g.moveTo(p.x,p.y-10);g.lineTo(p.x+p.face*10,p.y-28);g.stroke();
  g.drawImage(A.phao,x-4,y+nhun-5);
  if(buoc=='can')g.drawImage(A.bao,p.x-9,p.y-72+(now/100&1));
}
// --- nút túi đồ ---
$('#hud').insertAdjacentHTML('beforeend','<button class="b" id="tui"><img src="assets/cc_tui.png" alt="Túi đồ"></button>');
$('#tui').onclick=()=>{if(!ride&&!cau)tui()};
// đang câu thì đứng yên, chỉ nút Tấn công mới thu cần
for(const [o,ns] of [[joy,'xy'],[keys,'lrud']])for(const n of ns){let v=o[n]||0;Object.defineProperty(o,n,{get:()=>cau?0:v,set:x=>{v=x},enumerable:true})}
const thuCan=()=>{if(cau.buoc=='cho'||cau.buoc=='can'){cau=null;toast('Đã thu cần')}};
$('#atk').onclick=()=>cau?thuCan():attack();
const phimCu=onkeydown;onkeydown=e=>{if(cau&&e.key==' ')return thuCan();phimCu(e)};
const mapCu=$('#map').onclick;$('#map').onclick=()=>cau?toast('Bấm Tấn công để thu cần trước'):mapCu();
