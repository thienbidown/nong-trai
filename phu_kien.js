// ===== PHỤ KIỆN (nạp sau cau_ca.js) =====
const TIEM_PK=245; // giữa tiệm "Quần áo - Phụ kiện" trên phố
const PK={ // tên, vị trí đeo, giá (nón lá không bán: phần thưởng câu đủ 5 loại cá)
  non:['Nón lá','dau',0], no:['Nơ hồng','dau',150], vm:['Vương miện','dau',1500], kinh:['Kính đen','mat',300]};
const VITRI={dau:'đội đầu',mat:'đeo mắt'};
const hPK=k=>hinh('pk_'+k);
const K=()=>me.pk||(me.pk={co:{},mac:{}});
const coDo=k=>k=='non'?!!F().non:!!K().co[k];
// đang mặc gì: chưa chọn lần nào mà đã có nón lá thì đội nón lá như trước
const dangMac=d=>{const m=d&&d.pk&&d.pk.mac||{};return {dau:m.dau??(d&&d.f&&d.f.non?'non':''),mat:m.mat||''}};

const anhMac={non:img('cc_non'),no:img('mac_no'),vm:img('mac_vm'),kinh:img('mac_kinh'),phai:img('mac_kinh_phai'),trai:img('mac_kinh_trai')};
// đầu mèo nhấp nhô theo từng khung hình: [đứng, đi sang phải, đi sang trái]
const NHUN=[[0,0,1,1,0,0],[1,0,1,1,0,1],[1,0,1,1,0,1]];
// x, y là góc trên trái của khung mèo 32×32
function veDo(c,x,y,hang,khung){
  const m=dangMac(farms[c]), n=NHUN[hang][khung], ve=(a,dx,dy)=>g.drawImage(anhMac[a],x+dx,y+dy+n);
  if(m.mat=='kinh'){if(hang==0)ve('kinh',7,11);else if(hang==1)ve('phai',17,11);else ve('trai',3,11)}
  if(m.dau=='non')ve('non',[2,8,-5][hang],-5);
  if(m.dau=='vm')ve('vm',[10,17,3][hang],0);
  if(m.dau=='no')ve('no',[18,15,8][hang],3);
}

function macDo(k){const o=PK[k][1];K().mac[o]=dangMac(me)[o]==k?'':k;save()}
function tiemPK(){
  const cuon=$('#modal').scrollTop;
  modal(`<h3>Tiệm phụ kiện · ${me.xu} xu</h3>`+['no','kinh','vm'].map(k=>{const [ten,o,gia]=PK[k];
    return `<div class="hang">${hPK(k)}<span>${ten}<br><small>${VITRI[o]}</small></span><button data-mua="${k}" ${coDo(k)||me.xu<gia?'disabled':''}>${coDo(k)?'Đã có':gia+' xu'}</button></div>`}).join('')+
    '<p><small>Mua xong được đeo ngay. Tháo ra hoặc đổi món trong túi đồ.</small></p><button id="x">Đóng</button>');
  $('#modal').scrollTop=cuon;
  all('[data-mua]').forEach(b=>b.onclick=()=>{const k=b.dataset.mua,[,o,gia]=PK[k];if(coDo(k)||me.xu<gia)return;
    me.xu-=gia;K().co[k]=1;K().mac[o]=k;keuLai(xuKeu);save();tiemPK()});
  $('#x').onclick=()=>modal();
}
// dùng cho mục "Phụ kiện" trong túi đồ
const hangPK=()=>Object.keys(PK).filter(coDo).map(k=>{const [ten,o]=PK[k], dang=dangMac(me)[o]==k;
  return [hPK(k),ten,`${VITRI[o]}${dang?' · đang dùng':''}`,dang?'Tháo':'Đeo',()=>{macDo(k);tui(3)}]});

const drawPK=draw;
draw=function(){
  drawPK();
  if(P.map=='street'&&!busy()&&Math.abs(P.x-TIEM_PK)<70){
    g.font='16px Pixel,monospace';g.textAlign='center';
    g.fillStyle='#f5d9a0';g.fillRect(TIEM_PK-62,152,124,20);g.fillStyle='#4a2c17';g.fillText('Bấm Tương tác',TIEM_PK,167);
  }
};
