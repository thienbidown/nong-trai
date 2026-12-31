// ===== CÂU CÁ (nạp sau game.js) =====
const NPC=[1012,800];
const CA=[ // tên, tỉ lệ, giá, tốc độ cá, giây đổi hướng, tụt thanh/giây, màu
 ['Cá rô',50,4,28,1.6,.10,'#7a8f4a'],['Cá chép',30,10,40,1.3,.11,'#d98a4a'],['Cá trắm',15,25,55,1.1,.12,'#6c7f95'],
 ['Cá chép vàng',4,80,70,.9,.13,'#f4c430'],['Rùa Hồ Gươm',1,0,80,.8,.13,'#4f8a4b']];
const CAN=[['Cần gỗ',0,36,1,'#8a5a2b','được tặng'],['Cần trúc',200,45,1,'#7fae3a','vùng xanh rộng hơn'],
 ['Cần carbon',1000,54,.7,'#4a5568','rộng hơn, cá đớp nhanh'],['Cần vàng',2500,62,.7,'#f4c430','rộng nhất, đớp nhanh, cá +10% giá']];
const MOI=[['Mồi giun',3,1,1,1,'#d9707a','mồi cơ bản'],['Mồi tổng hợp',5,1.1,.8,1,'#8a6fd1','hiếm +10%, đớp nhanh 20%'],
 ['Mồi tôm',10,1.25,1,1,'#ff8a5c','hiếm +25%'],['Mồi hoá học',20,1.5,1,.85,'#6ee06e','hiếm +50%, giá cá -15%']];
const F=()=>me.f||(me.f={rod:-1,co:[0,0,0,0],bait:-1,moi:[0,0,0,0],bag:{},so:[0,0,0,0,0]});

// --- pixel art vẽ bằng code ---
function px(rows,mau,s=3){const c=document.createElement('canvas');c.width=16*s;c.height=16*s;const x=c.getContext('2d');
  rows.forEach((r,j)=>[...r].forEach((k,i)=>{if(k!='.'){x.fillStyle=k=='c'?mau:{o:'#4a2c17',w:'#fff',y:'#f5d9a0'}[k];x.fillRect(i*s,j*s,s,s)}}));return c.toDataURL()}
const H_CA=['','','','','.....oooo.......','...ooccccoo...oo','..occcccccco.oco','.ocwocccccccoCco','.occcccccccccCco','..oyyyyyccco.oco','...ooyyyyoo...oo','.....oooo.......'].map(r=>r.replace(/C/g,'c'));
const H_RUA=['','','','.....oooooo.....','....occoocco....','...occoccocco...','.ooocoocc oocoo.','oyyoccccccccccoo','owyooccoccoccooo','oyyoooooooooooo.','.oo.oyyo..oyyo..','....oooo..oooo..'].map(r=>r.replace(/ /g,'c'));
const H_CAN=['.............ooo','............occw','...........occ.w','..........occ..w','.........occ...w','........occ....w','.......occ.....w','......occ......w','.....occ.......w','....occ........w','...occ........oo','..ooo.........o.','.oyo............','oyo.............','oo..............'];
const H_MOI=['','','....oooooooo....','....oyyyyyyo....','....oooooooo....','...occcccccco...','...occcccccco...','...owwwwwwwwo...','...owcwwcwcwo...','...owwwwwwwwo...','...occcccccco...','...occcccccco...','....oooooooo....'];
const hinh=u=>`<img class="hinh" src="${u}">`;
const hCa=i=>hinh(px(i<4?H_CA:H_RUA,CA[i][6])), hCan=i=>hinh(px(H_CAN,CAN[i][4])), hMoi=i=>hinh(px(H_MOI,MOI[i][5]));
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
    ()=>[...hangCa(false),...SEEDS.map((s,t)=>[hinhCay(t,3),s.n,`${me.items[t]} cái · ${me.seeds[t]} hạt`])],
    ()=>[...CA.map((c,i)=>[f.so[i]?hCa(i):hinh(px(H_CA,'#999')),f.so[i]?c[0]:'???',f.so[i]?`đã câu ${f.so[i]}`:'chưa câu được']),
      ['','Phần thưởng',f.non?'Đã nhận nón lá':'Đủ 5 loại được nón lá']]][tab]();
  if(!rows.length)rows.push(['','Trống','Gặp mèo ngư dân ở Tháp Rùa']);
  bang('Túi đồ',['Đồ câu','Kho','Sổ cá'],tab,rows,tui);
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
// --- thả cần, chờ, giật ---
let cau=null, giu=false;
function tha_can(o){
  const f=F();if(f.rod<0)return toast('Gặp mèo ngư dân ở Tháp Rùa để nhận cần');
  let m=f.bait;if(m<0||!f.moi[m])return toast('Chưa có mồi: mua ở mèo ngư dân hoặc gắn mồi trong túi đồ');
  f.moi[m]--;save();
  cau={o,m,rod:f.rod,buoc:'cho',t:Date.now()+(3000+Math.random()*4000)*CAN[f.rod][3]*MOI[m][3]};
}
function chonCa(m){
  const w=CA.map((c,i)=>c[1]*(i>1&&m>=0?MOI[m][2]:1));let r=Math.random()*w.reduce((a,b)=>a+b);
  return w.findIndex(v=>(r-=v)<0);
}
const actCu=act;
act=function(){
  if(cau){
    if(cau.buoc=='can'){const i=chonCa(cau.m);Object.assign(cau,{buoc:'keo',i,y:0,v:0,ca:10,dich:60,doi:0,p:.35,last:performance.now()});giu=false;moKhung();requestAnimationFrame(keoCa)}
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
  c.v+=(giu?260:-260)*dt;c.v*=1-2*dt;c.y+=c.v*dt;
  if(c.y<0){c.y=0;c.v*=-.3}if(c.y>H-h){c.y=H-h;c.v=0}
  if((c.doi-=dt)<0){c.doi=doi*(.6+Math.random()*.8);c.dich=Math.random()*(H-10)}
  c.ca+=Math.sign(c.dich-c.ca)*Math.min(vc*dt,Math.abs(c.dich-c.ca));
  const trung=c.ca+5>=c.y&&c.ca+5<=c.y+h;c.p+=(trung?.22:-tut)*dt;
  k.clearRect(0,0,200,160);o_(72,12,56,136,'#4a2c17');o_(78,15,30,H,'#3f8386');
  o_(78,145-c.y-h,30,h,trung?'#7fe35a':'#4f9a3c');
  const y=145-c.ca-8;o_(85,y+2,14,7,CA[c.i][6]);o_(99,y,4,11,CA[c.i][6]);o_(87,y+3,2,2,'#fff');
  o_(113,15,10,H,'#f5d9a0');o_(113,145-H*c.p,10,Math.max(0,H*c.p)|0,'#e8782f');
  chu('Giữ để kéo lên',159);
  if(c.p>=1)return duoc(c);
  if(c.p<=0){kh.remove();cau=null;return toast('Cá sổng mất rồi!')}
  requestAnimationFrame(keoCa);
}
function duoc(c){
  const f=F(),i=c.i;f.so[i]++;let tin;
  if(i<4){const gia=Math.round(CA[i][2]*(c.rod==3?1.1:1)*(c.m<0?1:MOI[c.m][4])),key=i+'_'+gia;
    f.bag[key]=(f.bag[key]||0)+1;tin=`Câu được ${CA[i][0]} (${gia} xu)`}
  else{me.xu+=200;f.danhHieu=1}
  if(!f.non&&f.so.every(Boolean)){f.non=1;tin=(tin?tin+'. ':'')+'Đủ bộ, được tặng nón lá!'}
  save();cau=null;
  if(i<4){kh.remove();return toast(tin)}
  cuRua();
}
function cuRua(){
  const rua=new Image;rua.src=px(H_RUA,CA[4][6],1);const t0=performance.now();cau={buoc:'xem'};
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
  if(f.non)[4,10,16,22,26].forEach((w,j)=>{g.fillStyle=j==4?'#8a5a2b':'#efd78f';g.fillRect((p.x-w/2)|0,(p.y-32-lift+j*2)|0,w,2)});
  if(f.danhHieu){g.font='16px Pixel,monospace';g.textAlign='center';g.fillStyle='#ffe27a';g.fillText('★ Bạn của Cụ Rùa',p.x,p.y-46-lift)}
}
const drawCu=draw;
draw=function(){
  drawCu();
  if(P.map=='lake'){
    g.drawImage(npcImg,(Math.floor(Date.now()/260)%6)*48,0,48,40,NPC[0]-24,NPC[1]-34,48,40);
    veTen({x:NPC[0],y:NPC[1]-4},'Mèo ngư dân');
  }
  for(const c in others){const o=others[c];if(o.map==P.map&&Date.now()-o.at<3000)nonLa(o,c)}
  if(!ride)nonLa(P,cat);
  if(!cau||!cau.o)return;
  if(cau.buoc=='cho'&&P.map!='lake'){cau=null;return}
  const now=Date.now();
  if(cau.buoc=='cho'&&now>=cau.t){cau.buoc='can';cau.t=now+1000;keuLai(chatKeu)}
  else if(cau.buoc=='can'&&now>cau.t){cau=null;return toast('Chậm mất rồi, cá đi mất!')}
  const [x,y]=cau.o, nhun=cau.buoc=='can'?3:(now/400&1);
  g.strokeStyle='#fff';g.lineWidth=1;g.beginPath();g.moveTo(P.x+P.face*10,P.y-28);g.lineTo(x,y+nhun);g.stroke();
  g.strokeStyle=CAN[cau.rod][4];g.lineWidth=2;g.beginPath();g.moveTo(P.x,P.y-10);g.lineTo(P.x+P.face*10,P.y-28);g.stroke();
  g.fillStyle='#d8402f';g.fillRect(x-3,y+nhun-3,6,3);g.fillStyle='#fff';g.fillRect(x-3,y+nhun,6,3);
  if(cau.buoc=='can'){g.fillStyle='#4a2c17';g.fillRect(P.x-7,P.y-66,14,26);g.fillStyle='#ffe27a';g.fillRect(P.x-2,P.y-63,4,13);g.fillRect(P.x-2,P.y-47,4,4)}
};
// --- nút túi đồ ---
$('#hud').insertAdjacentHTML('beforeend',`<button class="b" id="tui"><img src="${px(['','.....oooooo.....','.....o....o.....','...oooooooooo...','..occcccccccco..','..occcccccccco..','..ooooooooooo...','..occcooyooccco.','..occcoyyyoccco.','..occcccccccco..','..occcccccccco..','...oooooooooo...'],'#c8853f',4)}" alt="Túi đồ"></button>`);
$('#tui').onclick=()=>{if(!ride&&!cau)tui()};
// đang câu thì đứng yên, chỉ nút Tấn công mới thu cần
for(const [o,ns] of [[joy,'xy'],[keys,'lrud']])for(const n of ns){let v=o[n]||0;Object.defineProperty(o,n,{get:()=>cau?0:v,set:x=>{v=x},enumerable:true})}
const thuCan=()=>{if(cau.buoc=='cho'||cau.buoc=='can'){cau=null;toast('Đã thu cần')}};
$('#atk').onclick=()=>cau?thuCan():attack();
const phimCu=onkeydown;onkeydown=e=>{if(cau&&e.key==' ')return thuCan();phimCu(e)};
const mapCu=$('#map').onclick;$('#map').onclick=()=>cau?toast('Bấm Tấn công để thu cần trước'):mapCu();
