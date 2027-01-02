// ===== Cờ vua ở quán trà đá (phố) =====
const BAN=[122,272], BXH=[166,256];
// quân cờ pixel 12x13: viền tự thêm
const HINH={p:'............|............|............|.....##.....|....####....|....####....|.....##.....|....####....|.....##.....|....####....|...######...|..########..|..########..',
r:'............|............|..##.##.##..|..########..|...######...|....####....|....####....|....####....|....####....|...######...|..########..|.##########.|.##########.',
n:'............|.....#.#....|.....###....|....#####...|...##.####..|..########..|..########..|......###...|.....####...|....####....|...######...|..########..|..########..',
b:'.....##.....|....####....|...###.##...|...##.###...|...#.####...|...######...|....####....|.....##.....|....####....|.....##.....|...######...|..########..|.##########.',
q:'.#...##...#.|.#...##...#.|.##.####.##.|.##########.|..########..|..########..|...######...|....####....|....####....|...######...|..########..|.##########.|.##########.',
k:'.....##.....|...######...|.....##.....|..##.##.##..|.##########.|.##########.|..########..|...######...|....####....|...######...|..########..|.##########.|.##########.'};
const QUAN={};
for(const mau of 'wb')for(const k in HINH){
  const c=document.createElement('canvas');c.width=14;c.height=15;const x=c.getContext('2d'),h=HINH[k].split('|');
  const to=(dx,dy,m)=>{x.fillStyle=m;h.forEach((d,j)=>[...d].forEach((o,i)=>o=='#'&&x.fillRect(i+1+dx,j+1+dy,1,1)))};
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])to(a,b,mau=='w'?'#4a2c17':'#f5d9a0');
  to(0,0,mau=='w'?'#fffaf0':'#2b1d22');QUAN[mau+k]=c.toDataURL();
}
document.head.insertAdjacentHTML('beforeend',`<style>
#co{position:fixed;inset:0;z-index:3;background:#000a;display:flex;flex-wrap:wrap;align-items:center;align-content:center;justify-content:center;gap:10px;font-family:Pixel,monospace;color:#4a2c17}
#co[hidden]{display:none}
#co .bc{display:grid;grid-template-columns:repeat(8,var(--o));--o:min(44px,calc((100dvh - 40px)/8),calc((100vw - 250px)/8));border:16px solid transparent;border-image:url(assets/khung.png) 8 fill/16px}
#co .bc i{width:var(--o);height:var(--o);background:#f0d9a8 center/90% no-repeat;image-rendering:pixelated}
#co .bc i.t{background-color:#b9804a}#co .bc i.c{box-shadow:inset 0 0 0 3px #2f7fc4}#co .bc i.d{box-shadow:inset 0 0 0 4px #3f9a55}#co .bc i.h{background-color:#e0685a}
#co .p{border:16px solid transparent;border-image:url(assets/khung.png) 8 fill/16px;image-rendering:pixelated;padding:0 4px;width:200px;text-align:center;max-height:96dvh;overflow:auto}
#co button{font:inherit;margin:3px;padding:2px 6px;background:none;border:6px solid transparent;border-image:url(assets/o_sang.png) 3 fill/6px;image-rendering:pixelated;color:#4a2c17;cursor:pointer}
#co .p{touch-action:pan-y;font-size:clamp(12px,4.2vh,18px);line-height:1.2;-webkit-text-size-adjust:100%;text-size-adjust:100%}#co button{touch-action:manipulation}
#co .x{position:fixed;left:calc(8px + env(safe-area-inset-left));top:8px;width:48px;height:48px;z-index:4}
#co .pc{width:40px;height:40px;image-rendering:pixelated}</style>`);
// âm thanh cờ vua
const KEU={};for(const n of ['bat_dau','di','an','chieu','thang','thua'])KEU[n]=snd(`co_${n}.wav`,.7);
const keuNuoc=san=>keuLai(KEU[/[+#]/.test(san)?'chieu':san.includes('x')?'an':'di']);
const cv_=document.createElement('div');cv_.id='co';cv_.hidden=true;document.body.append(cv_);
let cho=false, loiMoi=null, chonO=null, choPhong=null, thay=0;
const diem=c=>farms[c]?.co??100;
const doiThu=v=>v.w==cat?v.b:v.w;
const dung=v=>{const c=new Chess();for(const m of v.m)c.move(m);return c};
const guiVan=()=>me.van&&gui('co',{t:'van',tu:cat,v:me.van});
function moCo(){
  if(!sb)return toast('Cờ vua cần chơi online');
  cv_.hidden=false;chonO=choPhong=null;thay=Date.now();
  if(!me.van||me.van.kq){
    if(loiMoi&&Date.now()-loiMoi.at<5000){cho=true;gui('co',{t:'vao',tu:cat,den:loiMoi.c})}
    else{cho=true;gui('co',{t:'moi',tu:cat})}
  }
  veBanCo();
}
function dongCo(){cv_.hidden=true;cho=false}
function gop(s){
  const v=me.van;if(!s||!v||s.id!=v.id)return;
  let doi=false;
  if(s.m.length>v.m.length){v.m=[...s.m];v.xin=s.xin;chonO=choPhong=null;doi=true;keuNuoc(v.m[v.m.length-1])}
  else if(s.m.length==v.m.length&&s.xin&&!v.xin){v.xin=s.xin;doi=true}
  if(s.kq&&!v.kq){v.kq=s.kq;doi=true}
  if(doi){tinhDiem();save();veBanCo()}
}
function tinhDiem(){
  const v=me.van;if(!v||!v.kq||v.tinh)return;
  const toi=v.w==cat?0:1, ta=v.d[toi], ho=v.d[1-toi];
  const them=v.kq=='h'?Math.sign(ho-ta):v.kq==(toi?'b':'w')?7:-5;
  me.co=(me.co??100)+them;v.tinh=them;me.cu=v;cho=false;
  if(them>0)keuLai(KEU.thang);else if(them<0)keuLai(KEU.thua);
  toast(`Ván cờ kết thúc: ${them>0?'+':''}${them} điểm`);
}
function nhanCo(m){
  if(!me||m.tu==cat)return;
  if(m.t=='moi'){
    if(!loiMoi||Date.now()-loiMoi.at>8000)toast(`${NAMES[m.tu]} đang chờ ở bàn cờ trà đá`);
    loiMoi={c:m.tu,at:Date.now()};
    if(cho&&m.tu<cat)gui('co',{t:'vao',tu:cat,den:m.tu});
  }else if(m.t=='vao'){
    if(m.den!=cat||!cho||(me.van&&!me.van.kq))return;
    const [w,b]=Math.random()<.5?[cat,m.tu]:[m.tu,cat];
    me.van={id:Date.now(),w,b,m:[],d:[diem(w),diem(b)],kq:null};keuLai(KEU.bat_dau);cho=false;thay=Date.now();save();guiVan();veBanCo();
  }else{
    const v=m.v;
    if(cho&&!v.kq&&(v.w==cat||v.b==cat)&&me.van?.id!=v.id){me.van={...v,tinh:0};keuLai(KEU.bat_dau);cho=false;save();veBanCo()}
    if(me.van?.id==v.id){thay=Date.now();gop(v);if(me.van.kq&&!v.kq)guiVan()}
  }
}
function xong(kq){me.van.kq=kq;tinhDiem();save();guiVan();veBanCo()}
function di(from,to,promotion){
  const v=me.van,c=dung(v),r=c.move({from,to,promotion});if(!r)return;
  v.m.push(r.san);v.xin=null;chonO=choPhong=null;keuNuoc(r.san);
  if(c.game_over())v.kq=c.in_checkmate()?r.color:'h';
  tinhDiem();save();guiVan();veBanCo();
}
function veBanCo(){
  if(cv_.hidden)return;
  const v=me.van;
  if(cho||!v){cv_.innerHTML='<div class="p">Đang chờ người chơi khác ngồi vào bàn…<br><button data-a="dong">Đứng dậy</button></div>';return}
  const c=dung(v),toi=v.w==cat?'w':'b',luot=c.turn(),cuoi=c.history({verbose:true}).pop();
  if(v.kq)chonO=null;
  const di_=chonO?c.moves({square:chonO,verbose:true}).map(m=>m.to):[];
  let o='';
  for(let i=0;i<64;i++){
    const j=toi=='w'?i:63-i,sq='abcdefgh'[j%8]+(8-(j>>3)),q=c.get(sq);
    const lop=[((j%8)+(j>>3))%2?'t':'',sq==chonO||sq==cuoi?.from||sq==cuoi?.to?'c':'',di_.includes(sq)?'d':'',q&&q.type=='k'&&q.color==luot&&c.in_check()?'h':''].join(' ');
    o+=`<i class="${lop}" data-o="${sq}"${q?` style="background-image:url(${QUAN[q.color+q.type]})"`:''}></i>`;
  }
  const kq=!v.kq?'':v.kq=='h'?'Hoà!':v.kq==toi?'Bạn thắng!':'Bạn thua!';
  let p=`<b>${others[doiThu(v)]?.n||farms[doiThu(v)]?.ten||'Đối thủ'}</b> (${diem(doiThu(v))}đ)<br>Bạn cầm quân ${toi=='w'?'trắng':'đen'} (${diem(cat)}đ)<hr>`;
  if(kq)p+=`<b>${kq}</b> ${v.tinh>0?'+':''}${v.tinh}đ<br><button data-a="moi">Ván mới</button>`;
  else{
    p+=(luot==toi?'<b>Đến lượt bạn</b>':'Chờ đối thủ đi…')+(c.in_check()?'<br>Chiếu!':'')+'<br>';
    if(choPhong)p+='Phong cấp:<br>'+[...'qrbn'].map(k=>`<button data-p="${k}"><img class="pc" src="${QUAN[toi+k]}"></button>`).join('');
    p+=`<button data-a="hoa">${v.xin&&v.xin!=toi?'Đồng ý hoà':v.xin?'Đã xin hoà':'Xin hoà'}</button><button data-a="thua">Đầu hàng</button>`;
    if(Date.now()-thay>90000)p+='<br>Đối thủ vắng mặt<br><button data-a="xu">Xử thắng</button>';
  }
  cv_.innerHTML=`<div class="bc">${o}</div><div class="p">${p}${v.kq?'<button data-a="dong">Đóng</button></div><button class="x" data-a="dong">X</button>':'</div>'}`;
}
cv_.onclick=e=>{
  const t=e.target.closest('[data-o],[data-a],[data-p]');if(!t)return;
  const {o,a,p}=t.dataset, v=me.van;
  if(a=='dong')return dongCo();
  if(a=='moi'){me.van=null;return moCo()}
  const toi=v.w==cat?'w':'b';
  if(a=='thua')return xong(toi=='w'?'b':'w');
  if(a=='xu')return xong(toi);
  if(a=='hoa'){if(v.xin&&v.xin!=toi)return xong('h');v.xin=toi;save();guiVan();return veBanCo()}
  if(p)return di(...choPhong,p);
  const c=dung(v);if(v.kq||c.turn()!=toi)return;
  const m=chonO&&c.moves({square:chonO,verbose:true}).find(m=>m.to==o);
  if(m){if(m.promotion){choPhong=[chonO,o];return veBanCo()}return di(chonO,o)}
  chonO=c.get(o)?.color==toi?o:null;choPhong=null;veBanCo();
};
// bảng xếp hạng
function moBXH(){
  const ds=Object.keys(farms).map(Number).sort((a,b)=>diem(b)-diem(a));
  cv_.hidden=false;
  cv_.innerHTML=`<div class="p"><b>Xếp hạng cờ vua</b><hr>${ds.map((c,i)=>`${i+1}. ${c==cat?ten:others[c]?.n||farms[c].ten||'Chưa có tên'}: <b>${diem(c)}</b>`).join('<br>')}<br><button data-a="dong">Đóng</button></div>`;
}
// bấm tương tác ở phố
function hoiCo(){
  if(!cv_.hidden)return true;
  if(Math.abs(P.x-BAN[0])<28){moCo();return true}
  if(Math.abs(P.x-BXH[0])<30){moBXH();return true}
  return false;
}
function veCo(){
  const [a,b]=BXH;
  g.fillStyle='#4a2c17';g.fillRect(a-9,b-18,1,8);g.fillRect(a+8,b-18,1,8);g.fillRect(a-14,b-11,28,22);
  g.fillStyle='#fbe3b0';g.fillRect(a-12,b-9,24,18);
  [['#f4b52c',16],['#9db4cc',12],['#b8762a',8]].forEach(([m,w],i)=>{g.fillStyle=m;g.fillRect(a-9,b-6+i*5,3,3);g.fillStyle='#7a4a26';g.fillRect(a-4,b-5+i*5,w-3,1)});
}
// nhịp: gửi lại để không mất nước đi, và nhận kết quả đã lưu của đối thủ
setInterval(()=>{
  if(!me)return;
  if(ten&&me.ten!=ten){me.ten=ten;save()} // lưu tên để bảng xếp hạng hiện cả khi vắng
  if(cho&&!cv_.hidden)gui('co',{t:'moi',tu:cat});
  const v=me.van;if(!v||v.kq)return;
  const o=farms[doiThu(v)];gop(o?.van);gop(o?.cu);
  if(!cv_.hidden){guiVan();if(!cho&&Date.now()-thay>90000&&!cv_.querySelector('[data-a=xu]'))veBanCo()}
},2000);
