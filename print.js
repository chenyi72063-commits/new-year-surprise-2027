'use strict';
const $=s=>document.querySelector(s), screenCanvas=$('canvas'), cx=screenCanvas.getContext('2d',{alpha:false}),song=$('audio');
const duration=14,limit=(a,m=0,M=1)=>Math.min(M,Math.max(m,a)),mix=(x,y,u)=>x+(y-x)*u,step=(a,b,d)=>limit((a-b)/(d-b)),smooth=(a,b,d)=>{let u=step(a,b,d);return u*u*(3-2*u)},pop=x=>1+2.5*(x-1)**3+1.5*(x-1)**2;
let H=760,idx=0,loaded=false,start=null,down=null,amount=0,offset=0,extra=[],finish=false,muted=false,manual=false,launchPull=0,launchX=0,wishAt=-100,usingPersonal=true;
let wishes=[
 ['祝你今年','吃饭总能坐在窗边。'],
 ['愿你想见的人','刚好也在来见你的路上。'],
 ['祝你今年','有钱有闲，猫狗双全。'],
 ['睡到自然醒，','醒来有好消息。'],
 ['祝你新的一年','每个周一都像周五。'],
 ['祝你今年的快乐','多到需要开个小号。'],
 ['今年也请像猫一样','理直气壮地被爱。'],
 ['今年，见面多一点。','就从一起吃顿饭开始。'],
 ['2027 的每一天，','都比昨天多一点甜。'],
 ['愿你钱包鼓鼓，','烦恼清零，好运连连。'],
 ['不用事事都完美，','开心本身就是满分。'],
 ['愿你今年走过的路，','拐角总能遇见好风景。'],
 ['把 2026 的疲惫撕掉，','2027 只装满轻松与光。'],
 ['祝你胃口极好，','睡眠安稳，心里有光。'],
 ['愿你所有的期待，','今年都有稳稳的回响。'],
 ['新的一年，','少一点内耗，多一点大笑。'],
 ['愿你被温柔以待，','也永远保有说不的底气。'],
 ['祝你今年灵感不断，','努力都能换成惊喜。'],
 ['愿你三餐四季热气腾腾，','身边永远有同频的人。'],
 ['今年好运已自动续费，','请放心去喜欢这个世界。'],
 ['祝你所求皆如愿，','所行皆坦途，多喜乐。'],
 ['愿你拥有猫一样的松弛，','晒晒太阳就电量满格。'],
 ['新岁启封，','好事正一件件向你奔来。'],
 ['祝你今年偏财常来，','正财稳涨，花钱不犹豫。'],
 ['愿你眼底常有星光，','脚下常有自由的风。'],
 ['日子不必急着赶路，','今年慢慢走也很浪漫。'],
 ['愿你每一个认真许的愿，','都在 2027 悄悄发芽。'],
 ['祝你平安顺遂，','岁岁欢愉，万事胜意。']
];
function currentWish(){return personal&&usingPersonal?personal:wishes[idx]}
function nextWish(a){
 usingPersonal=false;
 idx=(idx+1+Math.floor(Math.random()*(wishes.length-1)))%wishes.length;
 wishAt=a;
 screenCanvas.setAttribute('aria-label',currentWish().join('')+' 拖鱼喂猫、轻点祝福换一句，或按空格投喂。')
}
function film(s,w){
 manual=true;let old=H;H=400*16/9;
 if(screenCanvas.width!==w){screenCanvas.width=w;screenCanvas.height=w*16/9}
 idx=6;launchPull=1;
 frame(s,s-2,pullDemo(s-1),swingDemo(s-1),true);
 H=old;return screenCanvas.toDataURL('image/jpeg',.966).split(',')[1]
}
function resize(){
 let box=screenCanvas.getBoundingClientRect();
 H=limit(400*box.height/box.width,652,1020);
 let dpr=limit(window.devicePixelRatio,1.5,2.65);
 screenCanvas.width=Math.round(box.width*dpr);screenCanvas.height=Math.round(box.height*dpr)
}
const time=()=>performance.now()*.001;
function render(){
 if(manual)return;
 let t=time();if(start===null)paperTime(t);let a=start===null?-1:t-start;
 if(a>5.33&&!finish){finish=true;$('nav').className='visible';screenCanvas.setAttribute('aria-label',currentWish().join('')+' 拖鱼喂猫、轻点祝福换一句，或按空格投喂。')}
 
 frame(t,a,amount,offset,false);
 requestAnimationFrame(render)
}
function music(at){if(muted)return;song.volume=.73;if(song.readyState>=1)song.currentTime=at;song.play().then(()=>{if(at&&song.currentTime<1.8)song.currentTime=at}).catch(()=>{})}
function release(){
 if(start!==null||!loaded)return;
 spring=autoAt=null;start=time();launchPull=amount;launchX=offset;down=null;music(1.825);
 if(navigator.vibrate)navigator.vibrate(18)
}

screenCanvas.onpointerdown=e=>{
 if(!loaded||down||e.isPrimary===false||autoAt!==null)return;unlock();
 if(start!==null){grab(e,time()-start);return}
 takePaper(e)
};
screenCanvas.onpointermove=e=>start===null?dragPaper(e):follow(e,time()-start);
screenCanvas.onpointerup=e=>start===null?letPaper(e):letGo(e,time()-start);
screenCanvas.onpointercancel=e=>start===null?letPaper(e,true):letGo(e,time()-start,true);
screenCanvas.onlostpointercapture=e=>{if(down?.[2]===e.pointerId)letPaper(e,true)};
screenCanvas.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();unlock();if(start===null){if(!down&&autoAt===null){autoAt=time();music(0)}}else if(finish)feed(time()-start,rightFish(time()-start))}};
$('#sound').onclick=()=>{
 muted=!muted;$('#sound').classList.toggle('off',muted);$('#sound').setAttribute('aria-label',muted?'打开声音':'关闭声音');
 if(muted){song.pause();stopCues();if(bus)bus.gain.value=0}else{unlock();if(start!==null&&time()-start<8.95)music(time()-start+2)}
};
$('#replay').onclick=()=>{
 song.pause();$('#snap').hidden=true;stopCues();play=idlePose();spring=autoAt=null;reaction=-20;reboundShake=-20;finish=false;start=null;down=null;amount=offset=0;extra=[];wishAt=-100;usingPersonal=true;idx=(idx+1+Math.floor(Math.random()*(wishes.length-1)))%wishes.length;
 $('nav').className='';screenCanvas.setAttribute('aria-label','下拉小猫，撕开 2026 开启 2027 新年惊喜')
};
let lastShake=0;
addEventListener('devicemotion',e=>{
 if(start===null||manual)return;
 const g=e.accelerationIncludingGravity;if(!g)return;
 const mag=Math.hypot(g.x||0,g.y||0,g.z||0);
 const now=time();
 if(mag>22&&now-lastShake>2.2){lastShake=now;triggerShower(now-start)}
});


let c,noise,seed=1;
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const pi=Math.PI,tau=2*pi,{sin,cos,abs,sqrt}=Math;
const red='#f33922',paper='#f8efd9',black='#191815',blue='#1244ac',lemon='#ffe748';
function move(x,y,r=0,s=1,h=s){c.save();c.translate(x,y);c.rotate(r);c.scale(s,h)}
function back(){c.restore()}
function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
function spot(x,y,w,h,k,r=0){c.beginPath();c.ellipse(x,y,w,h,r,0,tau);c.fillStyle=k;c.fill()}
function path(d,k,l,w=1,cap='round'){let p=new Path2D(d);if(k){c.fillStyle=k;c.fill(p,'evenodd')}if(l){c.lineJoin=c.lineCap=cap;c.lineWidth=w;c.strokeStyle=l;c.stroke(p)}}
function type(t,x,y,s,k,f='Arial',wt=500,align='center'){c.fillStyle=k;c.textAlign=align;c.textBaseline='middle';c.font=wt+' '+s+'px '+f;c.fillText(t,x,y)}
function grain(){
 if(!noise){noise=document.createElement('canvas');noise.width=960;noise.height=1920;let ctx=noise.getContext('2d'),a=ctx.createImageData(960,1920);for(let i=0;i<a.data.length;i+=4){let b=rnd();a.data[i]=a.data[i+1]=a.data[i+2]=b>.49?255:0;a.data[i+3]=rnd()**3*(rnd()>.997?127:32)}ctx.putImageData(a,0,0)}
 c.drawImage(noise,0,0,400,H)
}
const cut={
2:'M1 61L2 39 Q3 -1 44 0 Q88 -1 88 45 C88 86 55 112 36 136 L89 135 88 172 0 173 0 140 C6 115 54 71 54 45 C56 27 36 24 36 44 L36 61Z',
0:'M46 0C85 0 89 21 89 67L88 124 Q89 174 45 174 C6 174 1 149 1 115 L0 52 Q0 0 46 0ZM43 33Q35 33 35 48L35 121 Q34 142 44 142Q54 142 54 126L54 49Q54 32 43 33Z',
6:'M87 50L54 50Q56 29 44 30 Q34 30 34 48L34 75 C49 55 88 59 89 99L89 125 Q89 174 45 174 Q1 175 1 126L0 54C0 22 8 0 44 0Q90 -1 87 50ZM45 93Q35 93 35 108L35 128C35 147 54 148 54 129L54 108Q55 93 45 93Z',
7:'M0 1L90 0 90 33 Q55 105 57 172L16 173Q19 102 55 37L1 38Z'};
function mark(x,y,s,k){
 move(x,y,0,s);path('M-2 -13L2 -13 2 -3 10 -9 13 -6 5 1 14 5 12 9 3 5 3 14 -2 14 -2 5 -11 11 -14 7 -5 1 -14 -4 -12 -9 -3 -4Z',k);back()
}

function chunk(t,x,y,scale=1,k=black){
 move(x,y,0,scale);
 const strokes={
 '新':['M21 4l2 7M6 15l31 -2M11 18l4 10M32 16l-6 13M4 32l34 -2M21 31l1 30 -7 0 M10 43l-6 10 M30 42l6 6 M7 40l27 -2 M58 6l-15 6Q47 49 37 60 M46 28l16 -3 M55 30l-1 30'],
 '年':['M17 5l-12 19 M16 13l41 -2 M14 30l40 -2 M16 31l-1 15 M4 48l56 -3 M37 15l-1 47'],
 '快':['M6 23L3 37M16 4l-2 57 M23 19l4 8M30 15l23 -1 -1 18M26 34l35 -2 M39 4Q46 45 24 60 M42 36Q47 52 60 59'],
 '乐':['M51 5L14 12 11 31 56 29 M34 18v41l-10 -1 M17 42L6 55 M47 42l12 12']
 };
 if(strokes[t])for(let d of strokes[t])path(d,null,k,7.3,'square');
 back()
}
function word(x,y,sz,k,a=10){
 for(let i=0;i<4;i++){
 let u=pop(step(a-i*.105,0,.39));
 if(u<.01)continue;
 let j=i-1.5;
 move(x+j*sz*1.22,y+sin(i*4)*3+24*(1-u),(.04*sin(i*5+2)-.21*(1-u)),u);
 chunk('新年快乐'[i],-sz*.5,-sz*.5,sz/65,k);back()
 }
}
function eyes(t){return .025+.975*limit((abs((t+1.1)%3.3-1.65)-.022)/.08)}

const gold='#ffb920', coral='#fa5946';
function stroke(d,k=black,w=2){path(d,null,k,w)}
function hatch(x,y,r,n){
 move(x,y);
 for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
  const u=i/n,v=j/n;
  if(u*u+v*v<1)spot((i+.42*(j%2))*r/n,j*r/n,1,.86,coral)
 }
 back()
}
const face='M-125 0L-119 -98Q-118 -110 -108 -104L-52 -65Q-5 -74 45 -66L111 -106Q120 -111 120 -100L126 -5C139 59 83 82 3 84C-78 86 -136 59 -125 0Z';
function head(t,look,blink,strain=0,joy=0,hit=0,pose={}){
 if(joy<.5)stroke('M114 -104Q119 -112 121 -100L126 -34',paper,3.3);
 path(face,black);
 for(let j of [-1,1]){
  move(0,0,(pose.ears||0)*j,j,1);
  path('M75 -60L107 -86L105 -40Q94 -52 75 -60Z',coral);
  path('M77 -53L87 -60L86 -52L99 -55L95 -45Z',black);
  stroke('M111 -53L114 -87',paper,1.6);
  back()
 }
 for(let j of [-1,1]){
  move(j*34,-5,j*.06);
  if(strain>.48){
    move(0,0,0,j,1);
    stroke('M14 -12L-14 1L14 12',paper,5.6);back()
  }else if(blink<.2||hit>.6){
    stroke('M-19 5 Q-1 -10 19 4',paper,5.6)
  }else{
    move(0,0,0,1,blink);
    spot(0,0,26,36.6,paper);
    const px=look-j*1.6,py=-10+joy*7+(pose.dy||0);
    const pr=10.8+4.2*(pose.alert||0);
    spot(px,py,pr,20+2.4*(pose.alert||0),black);
    spot(px-2.5,py-10,2.6+.6*(pose.alert||0),3.2+.5*(pose.alert||0),paper);
    back()
  }
  back()
 }
 path('M-8 22Q-10 21 -8 25Q0 36 8 25Q11 21 7 22Z',coral);
 if(strain>.48)stroke('M-11 42Q0 31 11 42',paper,3);
 else if(pose.chew>.36){
   let puff=5*sin(t*32);stroke('M-13 38q7 '+(10+puff)+' 13 0q7 '+(10-puff)+' 13 0',paper,3);
   for(let i of [-1,1])spot(i*22,42,6+i*puff,6,coral)
 }else if(pose.pet>.32)stroke('M-17 35Q-9 49 0 34Q9 49 17 35',paper,3)
 else if(joy>.5){const om=pose.openMouth||0;move(0,35,0,1+(pose.bite||0)*.53+om*.32,1+(pose.bite||0)*.5+om*.45);move(0,-35);
   path('M-14 36Q0 40 14 35 Q13 57 0 56 Q-12 55 -14 36Z',coral);
   path('M-13 36L-5 38 -8 44Z M6 37L13 35 10 43Z',paper)
 back();back()}else stroke('M-11 35 Q-8 40 0 34 Q6 39 11 34',paper,2.2);
 const blush=1+(pose.blush||0)*.42;
 for(let j of [-1,1]){
  move(0,0,0,j,1);
  if(pose.blush>.08){move(78,9);c.globalAlpha=.28*pose.blush;spot(0,0,14*blush,9*blush,coral);back()}
  hatch(78,9,10*blush,3);
  let d='M76 22L153 11M75 31L151 37M72 40L134 64';
  stroke(d,black,2.65);c.save();c.clip(new Path2D(face));stroke(d,paper,2.15);back();back()
 }
}
function paw(x,y,ang,pads=false){
 move(x,y,ang);
 path('M-19 6Q-26 -19 -12 -21Q-4 -30 5 -24Q17 -26 20 -11L20 8Q18 24 0 24Q-18 24 -19 6',black);
 if(pads){
  for(let j=-1;j<=1;j++)spot(j*10,-11+3*abs(j),3.4,4.4,coral,j*.27);
  path('M-10 7Q0 -10 10 7Q13 16 3 13L-4 14Q-13 15 -10 7Z',coral)
 }else stroke('M-9 -17l-1 7M0 -20L0 -12M10 -17L11 -10',paper,2.3);
 back()
}
function pullCat(t,p,dx,dy,ry,drop,spin,anchor){
 let tension=smooth(p,.12,.83),tremor=tension*(1+.65*smooth(p,.5,.68)),shake=tremor*sin(t*47),kick=sin(t*14)*tension;
 let rb=t-reboundShake,rebound=rb>0&&rb<.68?sin(rb*34)*Math.exp(-rb*5.2)*.24:0;
 let swing=sin(t*2.3),tx=185+swing*6+dx*.45+drop*42+shake*2.2,ty=H*.546+p*H*.128+swing*4+kick*4+drop*(H*.52+130);
 let sz=Math.min(.99,H/815),a=.23+.08*swing-p*.29+spin+dx*.0025+shake*.021+rebound*.3;
 let ax=anchor.x,ay=anchor.y;
 let sx=tx+sz*(63*cos(a)-61*sin(a)),sy=ty+sz*(63*sin(a)+61*cos(a));
 // The claw travels with the printed six. Its elbow straightens under tension.
 let bow=1-p*.86;
 stroke('M'+ax+' '+ay+' C'+(ax+35*bow)+' '+(ay+81)+' '+(sx+109*bow)+' '+(sy-111)+' '+sx+' '+sy,black,38);
 paw(ax,ay,-.12+spin*.36);
 move(tx,ty,a,sz,sz*(1+p*.04));
 move(53,139,.36+.16*sin(t*3.6)+p*.19+.34*kick);
 stroke('M-11 -1C93 41 162 -51 110 -89Q91 -102 77 -84',black,32);
 stroke('M102 -77q12 -8 17 -6M111 -65q9 -5 15 -4',paper,2);
 back();
 path('M-71 23Q-110 111 -35 173Q76 234 91 145Q102 99 60 40Z',black);
 move(-16,132,sin(t*3)*.19+p*.21+kick*.45);
 stroke('M-6 1Q-32 47 -67 47',black,42);paw(-67,47,-1.44,true);back();
 move(37,142,cos(t*3)*.2+p*.26-kick*.43);
 stroke('M0 0Q28 58 10 72',black,42);paw(10,71,-2.82,true);back();
 move(-49,88,.09+.14*sin(t*4)+p*.14+.28*kick);
 stroke('M0 0Q-69 66 -85 25',black,36);paw(-85,22,-.56,true);back();
 path('M-82 53Q4 80 89 44L78 76Q7 111 -78 78Z',red);
 move(6,89,.34*sin(t*3-.6)-.44*p+.5*kick);
 stroke('M0 -1v13',gold,4);
 spot(0,16,14,14,black);spot(0,16,12,12,gold);
 stroke('M-10 15Q0 13 10 15M0 21v6',black,2);spot(0,20,2.5,2.5,black);spot(-5,10,2.5,1.4,paper,-.52);back();
 let strain=tension*(.75+.25*cos(10*t));
 move(0,-4*p,-.085*tension+.04*kick+rebound);
 head(t,6+2*sin(t*.9)+5*tension+rebound*18,eyes(t),strain,0,0,{alert:tension,dy:-3*tension,ears:-.22*tension+.07*kick+rebound*.7});
 if(tension>.2){
  move(-120,-62+12*sin(t*10),-.86,tension);
  path('M0 -11Q-17 10 0 11Q14 11 0 -11Z',teal,black,2);back()
 }
 back();
 back()
}

// The two passes share the same animation: a small false start, then a real yank.
const pullDemo=u=>.32*smooth(u,0,.22)-.25*smooth(u,.22,.39)+.93*smooth(u,.4,.94);
const swingDemo=u=>21*sin(u*7)*Math.sin(pi*limit(u));
let spring=null,autoAt=null,stage=0,reaction=-20,reboundShake=-20,ripFlecks=[];
function tickRip(k){
 if(k<=stage)return;
 stage=k;cue('tug',0,.72+.19*k);
 const now=time();
 for(let i=0;i<5;i++)ripFlecks.push({t:now,x:355-k*58+(rnd()-.5)*44,vx:(rnd()-.5)*75,vy:-35-rnd()*55,s:2+rnd()*2.4,r:rnd()*6});
 if(ripFlecks.length>24)ripFlecks.splice(0,ripFlecks.length-24);
 if(k===3){cue('pop',.045,1.45);if(navigator.vibrate)navigator.vibrate([9,32,12])}
 else if(navigator.vibrate)navigator.vibrate(7)
}
function takePaper(e){
 screenCanvas.setPointerCapture(e.pointerId);
 const t=time();
 spring=null;reaction=-20;stage=0;offset=amount=0;
 down=[e.clientX,e.clientY,e.pointerId,t,0];
 music(0);
 setTimeout(()=>{if(down?.[3]===t)song.pause()},1640)
}
function dragPaper(e){
 if(!down||e.pointerId!==down[2])return;
 let x=(e.clientX-down[0])*400/screenCanvas.clientWidth,y=(e.clientY-down[1])*H/screenCanvas.clientHeight;
 down[4]=Math.max(down[4],Math.hypot(x,y));
 // Arms take the first part of the load. A row of paper teeth lets go in three steps.
 offset=83*Math.tanh(x/94);
 let d=Math.max(0,y)+Math.min(66,abs(x)*.37);
 amount=limit(.79*d/144+.07*smooth(d,21,33)+.06*smooth(d,52,68)+.08*smooth(d,91,103));
 tickRip(amount>=.64?3:amount>.4?2:amount>.16?1:0)
}
function letPaper(e,cancel=false){
 if(!down||e.pointerId!==down[2])return;
 if(!cancel)dragPaper(e);
 let t=time(),dt=t-down[3],tap=down[4]<11;
 down=null;
 if(!cancel&&(amount>=.64||amount>.29&&dt<.21)){release();return}
 if(!cancel&&tap){autoAt=t;amount=offset=0;stage=0;return}
 song.pause();spring={t,p:amount,x:offset};
 if(!cancel){cue('pop',0,.83);cue('mew',.14,1.27);reaction=t;reboundShake=t}
}
function paperTime(t){
 if(autoAt!==null){
  let u=(t-autoAt)/.78;
  amount=pullDemo(u);offset=swingDemo(u);tickRip(amount>=.64?3:amount>.4?2:amount>.16?1:0);
  if(u>=1){autoAt=null;release()}
 }else if(spring){
  let a=t-spring.t,d=Math.exp(-a*7.5);
  amount=spring.p*cos(a*16)*d;offset=spring.x*cos(a*13)*d;
  if(a>.75){spring=null;amount=offset=0}
 }
}
function corner(t,a,p,dx,ry,dy,r){
 let q=limit(p),opening=smooth(q,0,.76),n=1-smooth(a,.03,.31);
 let lean=dx*.118-3*q,lift=dy-10*q,ang=-.043*q+dx*.00082+.47*r;
 if(q>0&&n>0){
  move(348,ry-5);c.globalAlpha=n;
  // Cut through to red stock. Each edge has its own torn silhouette.
  let border='M-52 15L-49 7 -44 8 -41 2 -31 4 -22 0 -19 3 -8 0 -1 3 7 0 11 3 24 0 29 2 35 0 40 4 46 2 48 8 52 12 48 23 51 29 48 37 52 53 50 59 53 82 46 142 -46 142 -52 79 -49 61 -53 51 -51 43 -54 37 -50 33 -53 28Z';
  c.beginPath();c.rect(-55,-1,110,Math.max(1,dy+2));c.clip();
  path(border,'#af301f');move(1,5);path(border,red);back();
  if(opening>.1){
   let b=.5+.5*sin(t*7);
   for(let i=0;i<3;i++){
    let z=(t*1.42+i/3)%1;
    spot(30+sin(7*z)*5,42-33*z,3.2*(1-z),3.2*(1-z),paper)
   }
   if(a<0)bait(15-21*opening+7*sin(t*5)-64*(1-opening)**2,lift*.47+3*b,.89*opening,-.26+.17*sin(t*6),t,butter);
  }
  back()
 }
 move(344+lean,ry+147+dy,ang);move(-46,-147);
 if(q>0&&n>0){
  move(0,0);c.globalAlpha=smooth(q,0,.21)*n;
  let paperEdge='M-5 5L-2 -5 5 -4 10 -10 17 -8 26 -12 35 -8 38 -11 49 -8 56 -11 70 -9 74 -12 80 -9 89 -10 95 -4 96 0 93 7 98 17 96 28 99 44 96 51 98 75 95 86 96 117 94 160 2 160 -4 111 0 99 -4 84 -2 68 -5 64 -2 56 -6 49 -4 32 -6 23 -2 20Z';
  move(3,2);path(paperEdge,'#d4bd98');back();
  path(paperEdge,paper);path('M-4 6L-2 -5 5 -4 10 -10 17 -8 26 -12 35 -8 38 -11 49 -8 56 -11 70 -9 74 -12 80 -9 89 -10 95 -4 96 0 83 -4 59 -1 35 -5 17 -3Z','#e7d3ad');back()
 }
 digit(6,red);back();back();
 return {x:344+lean-23*cos(ang),y:ry+146+dy-23*sin(ang)}
}
function flyingPaper(t,a,x){
 if(a<0||a>1.06)return;
 let u=step(a,0,.9),fx=338+7*sin(t*5)-194*sin(pi*u)+111*u,fy=H*.07+26+H*.25*u-64*sin(u*4.7);
 bait(fx,fy,.89+.22*sin(u*pi),-.19+.57*sin(u*6),t,butter,1-2*smooth(u,.33,.47));
 if(u>.35&&u<.6)ticks(fx-35,fy-21,-1,windowAt(u,.35,.41,.49,.6)*.8,black);

 for(let i=0;i<25;i++){
  if(a<.045+.006*(i%7))continue;let z=step(a,.006*(i%7),.69+.04*(i%5));
  let xx=346+(x*.8-40-(i*173%280))*z+23*sin(z*4+i)*z;
  let y=H*.1-14+(i*57%60)+z*(44-(i*167%245))+z*z*H*.68;
  move(xx,y,z*(i%2?11:-8)+i,(.44+.25*(i%4))*(1-smooth(z,.62,1)));
  path('M-7 -5L7 -4 4 4 -6 3Z',i%5===0?gold:paper);path('M-7 -5L-1 3 -6 3Z','#d2b793');back()
 }
}

// Paper separates under the staples. Lift the printed row on the loose flap.
function loosen(t,a,p,dx,ry){
 let q=limit(p),peel=smooth(q,.05,1),open=1-smooth(a,.04,.29);
 const tip=389-(300-dx*.43)*peel,level=ry-8;
 const raised=x=>Math.max(0,(x-tip)/(400-tip))*(13+27*q)*smooth(q,0,.38)*open;
 if(peel<=0||open<=0)return raised;
 move(0,0);c.globalAlpha=open*smooth(q,.05,.31);
 const edge=x=>level+fiber[x+3]*.55+2*sin(.07*x);
 let slit=new Path2D();slit.moveTo(402,edge(402));
 for(let i=402;i>=tip;i--)slit.lineTo(i,edge(i));
 for(let i=Math.ceil(tip);i<=402;i++)slit.lineTo(i,edge(i)+raised(i));
 slit.closePath();
 c.fillStyle='#ae271c';c.fill(slit);
 move(0,0);c.clip(slit);c.translate(0,3.2);c.fillStyle=red;c.fill(slit);back();
 // Torn fibres bridge the gap until the next tooth snaps.
 for(let i=0;i<7;i++){
  let x=tip+14+i*13;
  if(x>394)break;
  stroke('M'+x+' '+edge(Math.floor(x))+'l'+((i%2?2:-1)*q)+' '+(raised(x)*(i%2?.45:1.14)),paper,1.55)
 }
 for(let i=0;i<10;i++){
  let x=tip-4-i*3.4,y=level+2*sin(x*.27)+3*cos(i*14);
  if(x>0)spot(x,y,.7,.83,'#cc956d')
 }
 back();
 for(let f of ripFlecks){
  let age=t-f.t;if(age<0||age>.52)continue;
  let u=age/.52;
  move(f.x+f.vx*age,level+f.vy*age+185*age*age,f.r+age*9,1-u);
  box(-f.s*.5,-f.s*.5,f.s,f.s*.7,paper);back()
 }
 return raised
}



function tag(y,k,newYear=false,t=0){
 type(newYear?'01 / 01':'12 / 31',16,y,14.5,k,'Arial',900,'left');
 const label=newYear?'2 0 2 7  启 封':'辞 旧 迎 新';
 type(label,200,y,13.5,k,'sans-serif',900);
 const gap=newYear?64:52,len=newYear?38:48;
 for(let j of [-1,1]){
  move(200,y,0,j,1);
  box(gap+6,-.65,len,1.3,k);
  if(newYear){
   const pulse=1+.12*sin(t*3.2+j);
   mark(gap-1,0,.36*pulse,k);
   spot(gap+len+10,0,1.4,1.4,k)
  }else{
   spot(gap+1,0,1.6,1.6,k);
   spot(gap+len+10,0,1.2,1.2,k)
  }
  back()
 }
}
function promptLabel(y,film,t){
 if(film){
  type('今年就到这儿。',204,y,23,black,'sans-serif',900);
  for(let j of [-1,1]){move(200+95*j,y,0,.53);mark(0,0,1,red);back()}
  return
 }
 let s=.455;
 const strokes=[
  'M17 3L6 15 M20 20L5 37 M14 29L14 60 M38 3l6 7M27 18L57 16M41 20l1 35M28 37l27 -2M24 57L61 55',
  'M3 10L61 8M28 12L26 61M37 26l19 12',
  'M3 16L20 15M14 4L13 59L8 57M4 40l15 -7 M28 13l30 -2 -1 24 -29 2Z M29 25l27 -2 M39 3Q40 52 60 59l1 -7 M55 41Q42 53 24 59',
  'M5 12L30 5 M19 11l1 48 -8 -1 M2 27l58 -5 M5 46L31 34 M38 2Q37 45 59 59l1 -7 M52 7l6 7 M57 31L30 55'
 ];
 for(let i=0;i<4;i++){
  move(134+34*i,y-14,.027*sin(2*i),s);
  path(strokes[i],null,black,8.5,'square');back()
 }
 move(200,y+28+3*sin(t*4));
 path('M-11 -3L-1 4L11 -4 M-7 5L0 10L7 5',null,red,3.2);back()
}
function digit(n,k){
 path(cut[n],k);
 // Dry ink catches along one side of each cut edge.
 move(0,0);c.clip(new Path2D(cut[n]),'evenodd');
 for(let i=0;i<17;i++){
  let x=(34*i+37)%86,y=(91*i+17)%168;
  c.globalAlpha=.23;
  box(x,y,.6+i%3*.3,.64,k===paper?red:paper)
 }
 back()
}
function first(t,a,p,dx,film,print){
 let ripped=smooth(a,.02,.82),fall=step(a,.32,1.09)**2;
 let ry=H*.07,stretch=69*p,dy=stretch+ripped*(H*.68);
 tag(ry*.48,black);let flap=loosen(t,a,p,dx,ry);
 for(let j=0;j<3;j++){
  let x=13+j*95,bend=flap(x+88)-flap(x);
  move(x+flap(x)*.09+bend*.29,ry+flap(x)+bend*.64,(j%2?.009:-.009)-ripped*.04+bend*.0037);
  digit(j===1?0:2,red);back()
 }

 const anchor=corner(t,a,p,dx,ry,dy,ripped);
 pullCat(t,p,dx,dy,ry,fall,-.66*ripped,anchor);
 if(p>.27&&a<.25){
  let k=smooth(p,.27,.72)*(1-smooth(a,0,.25));
  for(let j of [-1,1]){
   move(184+dx*.49+151*j,H*.546+90*p-.04*H,-.16*j,j*k,k);
   stroke('M-7 -54Q14 -31 11 0 M7 -54Q28 -32 24 -6',red,3.3);back()
  }
 }
 if(p<.27&&t-reaction>1.12){
  move(82+dx*.63,H*.546-123*Math.min(.99,H/815)+p*87,-.14,1+.08*sin(t*5));
  path('M-5 -5L-23 -20L-18 -24L-2 -7Z M5 -10L-1 -35L5 -36L9 -10Z M-11 3L-38 -1L-37 -7L-11 0Z',red);back()
 }
 if(print)return;
 if(a<0&&!film&&t-reaction<1.12){
  let u=windowAt(t-reaction,.02,.17,.8,1.12);
  move(95,Math.max(247,H*.345),-.16,u);path('M-49 -22L48 -21L50 16L27 16L37 34L8 17L-46 22Z',black);
  type('再 来！',4,0,21,paper,'sans-serif',900);back()
 }
 if(a<.06&&p<.22){
  move(0,0);c.globalAlpha=1-smooth(p,.02,.22);promptLabel(H*.899,film,t);back()
 }else if(!film&&a<0&&p>.27){
  let u=pop(step(p,.27,.48));
  move(84,Math.max(247,H*.355),-.14,u);
  path('M-55 -19L51 -22L54 17L30 18L38 34L14 18L-54 21Z',black);
  type(p<.64?'用 力！':'松 手！',6,0,22,paper,'sans-serif',900);back()
 }
}
const fiber=Array.from({length:409},(_,i)=>4.2*sin(i*.096)+3.2*sin(i*.044+2)+1.7*sin(i*.46)+rnd()*3.2-1.6);
function rippedPage(t,a,p,dx,film){
 let k=smooth(a,.035,1.04);
 if(!k){box(0,0,400,H,paper);first(t,a,p,dx,film,false);return}
 // Right corner lifts first. The crease is smooth but the broken edge has paper fibers.
 let sw=sin(pi*k),depth=x=>-13+(H+52)*k+(x-174)*sw*(.78+dx*.005)+sin(x*.019+k*6)*sw*7;
 let line=depth,reach=smooth(a,.035,.195)*(1-smooth(a,.18,.38));
 depth=x=>line(x)+reach*(H*.074+40)*smooth(x,210,331);
 let top=(x)=>depth(x)+fiber[x+3];
 function edge(bias,fold=false){
  let q=new Path2D();q.moveTo(-2,H+64);
  for(let x=-2;x<=402;x++)q.lineTo(x,fold?depth(x)+bias:top(x)+bias);
  q.lineTo(402,H+64);q.closePath();return q
 }
 let crease=29*sw+6;
 c.fillStyle='#ae271c';c.fill(edge(-6));
 c.fillStyle='#fffbeb';c.fill(edge(-2));
 move(0,0);c.clip(edge(1));box(-2,-2,404,H+4,paper);
 first(t,a,p,dx,film,false);
 c.fillStyle='#d9c5a2';c.fill(new Path2D(makeFold(crease,0)));
 c.fillStyle='#e6d5b6';c.fill(new Path2D(makeFold(crease-2,1)));
 c.fillStyle='#f4e5c7';c.fill(new Path2D(makeFold(.41*crease,2)));
 function makeFold(n,m){
  let q=new Path2D();q.moveTo(-2,top(-2));
  for(let x=0;x<404;x+=2)q.lineTo(x,depth(x)+n*(.38+.77*x/400)+m);
  for(let x=402;x>=-2;x--)q.lineTo(x,top(x));
  q.closePath();return q
 }
 back()
}



function fish(x,y,s,r,k){
 move(x,y,r,s);
 path('M-18 0Q0 -17 15 -1 L24 -10L22 10L14 3Q-3 16 -18 0Z',k);
 spot(-8,-1,2,2,black);back()
}
function confetti(t,a){
 if(a<1.56)return;
 for(let i=0;i<64;i++){
 let s=sin(i*44.56),b=sin(i*358),k=[paper,black,'#ffd130','#80c8dc'][i%4];
 let u=((a-1.56)*(.17+.05*s)+abs(b)*.44);
 if(u>=1.04)continue;
 let x=200+sin(i*4.4)*295*Math.min(1,u*3.8)+sin(t*3+i)*11;
 let y=H*(.62-u*2.5+3*u*u)+s*100;
 if(x>54&&x<346&&a>2.72)continue;
 if(i%9===0)fish(x,y,.65,t*4+i,k);
 else {move(x,y,t*4+s*9);box(-3,-7,6*abs(sin(t*3+i)),14,k);back()}
 }
}

function partyHat(t){
 move(-23,-50,-.24+.048*sin(t*4),.93,.886);
 path('M-42 2L-4 -89L43 3Z',gold);
 c.save();c.clip(new Path2D('M-42 2L-4 -89L43 3Z'));
 for(let j=0;j<3;j++)path('M-50 '+(-4-j*25)+'l100 -36 0 12 -100 36Z',black);
 back();
 mark(-4,-90,.84,black);back()
}
function blower(t,age){
 if(age<0||age>1.22)return;
 let s=smooth(age,0,.21)*(1-smooth(age,.56,1.19));
 move(0,41,.24+.07*sin(t*9),s,Math.min(1,4*s));
 path('M0 -4L119 -10L119 8L0 5Z',gold);
 for(let j=1;j<8;j++){let x=j*15;path('M'+x+' '+(-4-x*.042)+'l-7 '+(9+x*.064)+'h6l7 '+(-9-x*.064)+'Z',red)}
 spot(119,-2,11,11,black);spot(119,-2,8,8,gold);spot(120,-2,3,3,black);
 if(s>.94){
  stroke('M139 -2L157 -6M134 -12L144 -23M136 7L152 14',paper,3)
 }
 back()
}
function party(t,a,film){
 const lastTap=extra.length?t-extra[extra.length-1].t:100;
 const beat=lastTap<1.5?lastTap:a-4.86;
 let mid=H*.467,sz=Math.min(1.065,H/765);
 if(a>.74&&a<1.48){
  let bl=(.03+.97*pop(step(a,.83,1.11)))*(1-smooth(a,1.31,1.48));
  for(let j of [-1,1]){spot(200+j*31,mid,23,33*bl,paper);spot(200+j*31+sin(t*5)*7,mid,10,18*bl,black)}
 }
 if(a>1.38){
  let q=pop(step(a,1.38,1.86));
  let hit=beat<0?0:1-step(beat,.05,.5);
  let tilt=.078*sin(t*2.55)-hit*.13;
  move(200,mid+9-13*hit+sin(t*5)*3,tilt,sz*q);
  for(let j of [-1,1]){
   move(j*99,17,j*(.81+.19*sin(t*5+j*.82)));
   stroke('M0 0 Q12 18 4 -58',black,35);paw(4,-58,.12,true);back()
  }
  partyHat(t);
  head(t,sin(t*3)*6,eyes(t),0,1,hit);
  blower(t,beat);back()
 }
 for(let j of [-1,1]){
  let u=pop(step(a,1.96,2.39));
  move(200+j*153,mid-79*sz,0,j*u*sz,u*sz);
  path('M-10 0l22 -12 2 5 -23 10Z M-22 -8l10 -20 5 3 -12 19Z M-6 12L13 9L14 15L-7 15Z',paper);back()
 }
}
function second(t,a,film){
 box(0,0,400,H,red);
 let ry=H*.067, fit=limit((H-620)/155,0,1);
 if(a>1.19){
  move(0,(1-smooth(a,1.15,1.93))*-310);tag(ry*.485,paper,true);back();
  for(let j=0;j<4;j++){
   let f=pop(step(a,1.33+j*.081,1.77+j*.081));
   move(13+95*j,ry-242*(1-f),-.03*(1-f)+.008*sin(t*2+j),1,.79+.21*fit);
   digit([2,0,2,7][j],paper);back()
  }
 }
 confetti(t,a);party(t,a,film);
 if(a>2.13){
  word(200,H*.674,69,paper,a-2.13);
  let words=personal||wishes[idx];
  let wy=H*(film?.845:.817);
  for(let i=0;i<words.length;i++){
   let u=step(a,2.98+i*.39,3.29+i*.39);
   if(u<=0)continue;
   let y=wy+(i-(words.length-1)/2)*29;
   move(200,y+(1-u)*13);c.globalAlpha=u;
   let w=words[i];c.font='800 22px sans-serif';let sz=22*Math.min(1,346/c.measureText(w).width);
   type(w,0,0,sz,black,'sans-serif',800);back()
  }
  if(film&&a>4.3){
   let r=pop(step(a,4.3,4.8));
   for(let j of [-1,1])fish(200+42*j,H*.944,.68*r,j>0?0:pi,paper);
   mark(200,H*.944,.55*r,black)
  }
 }
 for(let e of extra){
  let age=(t-e.t)/1.4;
  for(let j=0;j<9;j++){let r=tau*j/9;fish(e.x+age*200*cos(r),e.y+age*170*sin(r)+190*age**2,1-age,r+age*5,j%2?paper:'#ffcf27')}
 }
}

// Decode the short foley clips once. Unlock sound only during a real user gesture.
let context,bus;const playing=new Set();
function stopCues(){for(let s of playing){try{s.stop()}catch{}}playing.clear()}
const samples={},lastPlayed={};
function unlock(){
 if(muted||manual)return;
 try{
 if(!context){
  let AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return;
  context=new AC();bus=context.createGain();bus.connect(context.destination);
  for(let k of ['pop','toot','bite','mew','purr','tug']){
   fetch(k+'.mp3').then(r=>r.arrayBuffer()).then(b=>context.decodeAudioData(b)).then(b=>samples[k]=b).catch(()=>{})
  }
 }
 if(context.state==='suspended')context.resume().catch(()=>{});
 bus.gain.value=1
 }catch{}
}
function cue(k,delay=0,rate=1){
 if(!context||manual||muted||!samples[k])return;
 const now=context.currentTime;
 if(!delay&&now-(lastPlayed[k]??-10)<(k==='purr'?1.36:k==='tug'?.052:.11))return;
 lastPlayed[k]=now;
 let v=context.createBufferSource(),vol=context.createGain();
 v.buffer=samples[k];v.playbackRate.value=rate;vol.gain.value=.83;
 v.connect(vol);vol.connect(bus);playing.add(v);v.onended=()=>playing.delete(v);v.start(now+delay)
}

// Gestures in drawing coordinates. The actor only needs a short history of events.
const rightFish=(a)=>({x:337+13*sin(2.2*a),y:H*.335+5*sin(3*a+.2)});
function idlePose(){return {drag:null,look:null,flick:null,motion:[],score:0,bonus:-100,bonusIdx:0,shower:-100,lastFed:-100,food:null,strokes:0,prev:-1,petWarmth:0,petTilt:0,slapSide:0,track:{x:0,y:0,h:0,v:0,left:0,right:0,alert:0},mouth:null}}
let play=idlePose();
function triggerShower(a){
 if(a<3.8||a-play.shower<1.4)return;
 play.shower=a;eventAt('shower',a,200,H*.18);
 cue('toot',0,1.06);cue('pop',.09,1.2);
 if(!manual&&navigator.vibrate)navigator.vibrate([10,28,14])
}
const midY=()=>H*.47+8,scaleCat=()=>Math.min(1.065,H/765);
const centerMouth=()=>({x:200,y:midY()+44*scaleCat()});
const distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
function windowAt(u,a,b,c,d){return smooth(u,a,b)*(1-smooth(u,c,d))}
function impulse(t,f=18,d=5){return t<0?0:sin(t*f)*Math.exp(-d*t)}
function since(k,a){let e=play.motion.filter(e=>e.k===k).at(-1);return e?a-e.a:100}
function eventAt(k,a,x,y){
 play.motion.push({k,a,x,y});if(play.motion.length>30)play.motion.shift();
}
function ribbon(a){
 const r=rightFish(a);
 if(play.drag?.kind==='fish')return {...play.drag.point,size:1.17,dragging:true};
 if(play.flick){
  let u=step(a-play.flick.a,0,.76),v=u>=1?1:1-Math.exp(-5.2*u)*cos(9*u);
  let {x,y}=play.flick;
  return {x:limit(mix(x,r.x,v),29,367),y:limit(mix(y,r.y,v)-40*sin(u*pi),H*.24,H*.92),size:1}
 }
 const f=play.food,age=a-play.lastFed;
 if(f&&age<1.01){
  let u=smooth(age,0,.265),m=play.mouth||centerMouth();
  if(age<.54)return {x:mix(f.x,m.x,u),y:mix(f.y,m.y,u)-26*sin(pi*u),size:1-smooth(age,.16,.35),eating:true};
  return {...r,size:pop(step(age,.6,1.01))}
 }
 return {...r,size:1}
}
function feed(a,point){
 if(a-play.lastFed<.63||a-play.bonus>=0&&a-play.bonus<3.43)return;
 play.flick=null;play.food={...point};play.lastFed=a;play.score++;
 eventAt('bite',a,200,midY());cue('bite');
 if(play.score%3===0){play.bonus=a+.36;play.bonusIdx=(Math.floor(play.score/3)-1)%5;cue('mew',.49,1.26);cue('mew',.72,.80)}
 if(!manual&&navigator.vibrate)navigator.vibrate(12)
}
function speak(k,a,p){
 eventAt(k,a,p.x,p.y);
 if(k==='horn')cue('toot');
 if(k==='pet'||k==='rub')cue('purr',0,.94);
 if(k==='slap'||k==='number')cue('pop');
 if(k==='hat')cue('mew')
}
function touchPoint(e){
 let b=screenCanvas.getBoundingClientRect();
 return {x:limit((e.clientX-b.left)*400/b.width,0,400),y:limit((e.clientY-b.top)*H/b.height,0,H)}
}
function grab(e,a){
 if(a<1)return;
 let p=touchPoint(e),pos=ribbon(a);
 let kind='poke',dx=p.x-200,dy=p.y-midY(),sz=scaleCat();
 if(a<3.92)kind='chase';
 else if(p.y<H*.088&&p.x<335){triggerShower(a);return}
 else if(a>4.7&&p.y>H*.75&&p.y<H*.91){nextWish(a);eventAt('wish',a,p.x,p.y);cue('pop',0,1.15);if(!manual&&navigator.vibrate)navigator.vibrate(8);return}
 else if((distance(p,pos)<48||p.x>258&&p.y>H*.24&&p.y<H*.391)&&a-play.lastFed>.59)kind='fish';
 else if(p.y<H*.253)kind='number';
 else if(dy<-68*sz&&Math.abs(dx+34)<63)kind='hat';
 else if(Math.abs(dx)>104*sz&&abs(dy)<82*sz){kind='slap';play.slapSide=dx>=0?1:-1}
 else if(Math.abs(dx)<58*sz&&dy>3*sz&&dy<78*sz)kind='horn';
 else if(abs(dx)<130*sz&&abs(dy)<112*sz)kind='pet';
 else kind='fish';
 screenCanvas.setPointerCapture(e.pointerId);
 play.drag={id:e.pointerId,kind,point:p,origin:p,travel:0,a};
 play.look={...p,a};
 if(kind==='fish'&&a-play.bonus>=0&&a-play.bonus<3.43)kind='slap';
 play.drag.kind=kind;
 if(kind==='fish'){
  play.flick=null;play.drag.point=distance(p,pos)<48?pos:p
 }else if(kind==='chase')eventAt('chase',a,p.x,p.y);
 else if(kind==='pet'){play.petWarmth=Math.min(1,play.petWarmth+.32);play.petTilt=limit(dx/115,-1,1);speak('pet',a,p)}
 else if(kind==='number'||kind==='slap'||kind==='hat')speak(kind,a,p)
}
function follow(e,a){
 let d=play.drag,p=touchPoint(e);
 if(!d){if(e.pointerType==='mouse')play.look={...p,a};return}
 if(d.id!==e.pointerId)return;
 d.travel+=distance(d.point,p);d.point=p;play.look={...p,a};
 if(d.kind==='fish')return;
 if(d.travel>12&&(d.kind==='horn'||d.kind==='hat'))d.kind='pet';
 if(d.kind==='pet'){
  play.petTilt=mix(play.petTilt,limit((p.x-200)/110,-1,1),.28);
  play.petWarmth=Math.min(1,play.petWarmth+.045);
  if(since('rub',a)>.125){
   eventAt('rub',a,p.x,p.y);
   if(since('pet',a)>1.45)speak('pet',a,p)
  }
 }
}
function letGo(e,a,cancel=false){
 let d=play.drag;if(!d||d.id!==e.pointerId)return;
 play.drag=null;
 if(cancel)return;
 let p=touchPoint(e);play.look={...p,a};
 if(d.kind==='fish'){
  if(d.travel<12||distance(p,centerMouth())<93*scaleCat()||Math.abs(p.x-200)<106&&Math.abs(p.y-midY())<76)feed(a,d.point);
  else {play.flick={a,...p};speak('slap',a,p)}
 }else if(d.kind==='horn')speak('horn',a,p)
}
function demo(a){
 if(a>.05&&a<.15)play=idlePose();
 if(a>4.54&&a<5.42){
  let u=smooth(a,4.54,5.42);
  play.drag={kind:'fish',point:{x:mix(340,196,u)-198*sin(pi*u),y:H*(.335+.19*u)-33*sin(tau*u)}}
 }else play.drag=null;
 if(a>=5.42&&play.score===0)feed(a,centerMouth());
 if(a>=6.4&&since('horn',a)>50)eventAt('horn',a,200,midY());
 if(a>=7.66&&play.score===1)feed(a,rightFish(a));
 if(a>=8.76&&play.score===2)feed(a,rightFish(a))
}
function updatePlay(a,film){
 if(printing)return;
 if(film)demo(a);
 play.dt=limit(a-play.prev,0,.09);
 if(!film&&play.score>=3&&a-play.bonus>.63&&$('#snap').hidden){
  $('#snap').hidden=false;$('nav').classList.add('haspic')
 }
 if(play.prev<1.09&&a>=1.09)cue('pop');
 if(play.prev<2.3&&a>=2.3)cue('mew');
 if(play.prev<3.05&&a>=3.05)cue('pop');
 if(play.prev-play.bonus<1.25&&a-play.bonus>=1.25)cue('toot',0,.87);
 play.prev=a
}

// Paper cutouts, all in the same 400-unit view as the calendar.
const teal='#71d5cd',butter='#ffcc31';
function heart(x,y,r,tone=paper,rot=0){
 move(x,y,rot,r/22);
 path('M0 20C-4 16 -25 2 -21 -10Q-16 -25 0 -12Q16 -25 21 -10C25 2 4 16 0 20Z',tone);back()
}
function bait(x,y,s,r,t,col=butter,dir=1){
 if(s<=.01)return;
 move(x,y,r,s*dir,s);
 move(16,0,.42*sin(13*t));
 path('M-2 -2L17 -14Q20 -2 15 1Q19 6 17 14L-3 2Z',col,black,2.45);
 stroke('M4 0L12 -4M4 1L12 5',black,1.4);back();
 path('M-26 1Q-15 -21 5 -14L14 -20L11 -10L21 0Q6 15 -7 13Q-20 12 -26 1Z',col,black,2.5);
 spot(-13,-2,4.5,4.5,paper);spot(-14,-2,2.6,2.6,black);
 stroke('M-4 -9Q2 1 -5 9M6 -4l5 4 -5 4',black,2);
 back()
}
function ticks(x,y,j,r=1,k=paper){
 move(x,y,0,j*r,r);
 path('M-10 0l22 -12 2 5 -23 10Z M-22 -8l10 -20 5 3 -12 19Z M-6 12L13 9L14 15L-7 15Z',k);back()
}
function cord(x,y,bx,by,sag){
 path('M'+x+' '+y+' Q'+((x+bx)*.5+sag)+' '+((y+by)*.5+Math.abs(sag)*.54)+' '+bx+' '+by,null,black,1.8)
}
function yearRow(t,a){
 let ry=H*.067,sh=.79+.21*limit((H-620)/155);
 if(a<1.27)return;
 move(0,(1-smooth(a,1.27,1.75))*-100);tag(ry*.485,paper,true,t);back();
 for(let j=0;j<4;j++){
  let last=j===3,enter=last?2.83:1.34+.092*j;
  if(a<=enter)continue;
  let b=step(a,enter,enter+(last?.47:.4)),fall=pop(b);
  const bounce=play.motion.filter(m=>m.k==='number'&&Math.floor(m.x/100)===j).at(-1);
  let kick=bounce?impulse(a-bounce.a,24,4.2):0;
  let pend=last?impulse(a-3.09,14,3.6)*.33:0;
  let dy=-25*kick+9*impulse(a-3.09-.04*(3-j));
  move(57+95*j,ry-245*(1-fall)+dy,pend-.08*(1-b)+(j%2?1:-1)*.13*kick,1-.08*kick,sh*(1+.15*kick));
  move(-44,0);digit([2,0,2,7][j],paper);back();back()
 }
}
function littleBell(t,x,y){
 move(x,y,.65*sin(t*11));
 spot(0,0,12,12,gold);stroke('M-9 -2h18M0 5v5',black,2.3);spot(0,4,2.8,2.8,black);back()
}
function seams(y,w,t){
 // Irregular edges of the slit move with the cat.
 move(200,y,0,w/318,1);
 path('M-169 0L-105 -6L-86 -4L-20 -12L92 -7L118 -9L172 0L82 8L-55 9Z','#982422');
 path('M-166 1L-74 -1L2 1L99 -4L171 0L125 5L101 3L29 9L-63 4L-76 6Z','#ff9363');
 back()
}
function hunt(t,a){
 let y=H*.601,hi=H*.456,S=scaleCat();
 // A fish sweeps across the slit, changes its mind and darts back.
 let u=smooth(a,1.05,1.99),v=smooth(a,2.18,3.06);
 let fx=mix(455,56,u)+275*v,fy=H*.36+27*sin(u*5)-H*.112*v-38*sin(pi*v);
 let touch=play.motion.filter(e=>e.k==='chase').at(-1);
 if(touch){let w=windowAt(a-touch.a,0,.16,.19,.62)*(1-smooth(a,2.49,2.9));fx=mix(fx,limit(touch.x,38,365),w);fy=mix(fy,limit(touch.y,.29*H,.56*H),w)}
 let eye=limit((fx-200)*.11,-10,10);
 let open=smooth(a,1.09,1.46),popout=pop(step(a,1.12,1.68));
 if(a<1.25&&a>.72){
  let bl=.04+.96*smooth(a,.79,1.02);
  for(let j of [-1,1]){let px=200+j*31;
   spot(px,hi,24,33*bl,paper);spot(px+eye,hi,10,18*bl,black)}
 }
 let dip=windowAt(a,1.78,2.15,2.22,2.48);
 let crook=windowAt(a,2.05,2.28,2.29,2.46);
 let leap=step(a,2.32,3.45);
 let rise=4*leap*(1-leap),air=smooth(a,2.3,2.64)*(1-smooth(a,3.05,3.45));
 let land=smooth(a,3.025,3.398);
 const x=200-55*dip+53*sin(pi*leap)+12*sin(a*7)*(1-land);
 const cy=mix(y+110,hi,popout)+45*crook-rise*H*.175+land*H*.255;
 let sc=.83*S*(1-.16*air);
 seams(y,(186+139*open)*smooth(a,.87,1.16)*(1-smooth(a,3.31,3.75)),t);
 if(a>1.12){
  move(0,0);c.beginPath();c.rect(-20,0,440,y+2);c.clip();
  move(x,cy-9*sc,-.15*dip+.22*sin(leap*tau)-.11*air,sc*(1+.1*crook),sc*(1-.18*crook+.09*air));
  // Tail lags the jump, rear paws tuck on the way down.
  move(-11,151,-.23+.37*sin(t*6));
  stroke('M-13 -10C-172 49 -206 -119 -132 -92',black,31);
  stroke('M-152 -80l-7 -22M-161 -74l-14 -18',paper,2.7);back();
  path('M-60 17C-119 151 -55 197 36 186C92 179 83 85 48 22Z',black);
  for(let j of [-1,1]){
   move(33*j,143,-j*(.17+air*.71)+sin(t*5+j)*.13);
   stroke('M0 0Q-5 42 4 70',black,36);paw(4,68,pi,true);back()
  }
  path('M-70 58Q0 85 77 63L65 88Q9 107 -68 87Z',red);
  littleBell(t,0,104);
  back();back();
  for(let j of [-1,1]){
   let baseX=200+j*91-28*dip,baseY=y-7+sin(t*4+j)*2;
   let swipe=windowAt(a,1.76,1.999,2.025,2.24)*(j<0?1:0);
   let r=smooth(a,2.28,2.67)*(1-smooth(a,3.06,3.43));
   let px=mix(baseX,x+j*124*sc,r)-52*swipe;
   let py=mix(baseY,cy-(j>0?114:54)*sc,r)-swipe*H*.204;
   if(a>1.18){let k=pop(step(a,1.18,1.37))*(1-smooth(a,3.23,3.39));
    move(0,0);c.beginPath();c.rect(-24,-5,448,y+10);c.clip();
    stroke('M'+(x+j*39*sc)+' '+(cy+46*sc)+' Q'+(px+j*22)+' '+mix(y,cy+46,r)+' '+px+' '+py,black,33*sc);
    back();move(px,py,.21*j,k*S);paw(0,0,-.16*j,r>.36||swipe>.16);back()
   }
  }
  move(0,0);c.beginPath();c.rect(-2,-20,404,y+2);c.clip();
  move(x,cy,-.08+.0014*(fx-x)+.22*sin(leap*tau),sc*(1+.13*crook),sc*(1-.18*crook+.05*air));head(t,eye,eyes(a+1),crook,air,land>.8?1:0,{dy:limit((fy-cy)*.06,-6,8),alert:1,ears:sin(a*12)*.08});back();back();
  if(a>1.72&&a<2.22){let s=windowAt(a,1.72,1.87,2.05,2.22);ticks(318,hi-29,1,s)}
 }
 if(a>1.07&&a<3.45){
  let snap=smooth(a,2.88,3.45);fx=mix(fx,rightFish(a).x,snap);fy=mix(fy,rightFish(a).y,snap);
  bait(fx,fy,1.09+sin(a*7)*.06,.25*sin(a*9),t,butter,1-2*smooth(a,2,2.17)+2*smooth(a,2.71,2.92));
  if(a>2.97)ticks(355,fy-16,1,windowAt(a,2.97,3.09,3.22,3.39)*.78)
 }
}

function happyBurst(b){
 if(b<0||b>2.46)return;
 for(let j of [-1,1]){
  for(let i=0;i<30;i++){
   let v=(sin(39.41*i+j)*.5+.5),q=(sin(i*47.64)*.5+.5);
   let u=(b-.36*q)/1.78;
   if(u<0||u>.99)continue;
   let x=(j<0?0:400)-j*u*(65+v*493)+34*sin(12*u+i)*u;
   let y=H*(.68-(1.76+q*1.72)*u+3.73*u*u);
   if(y>H||y<-20)continue;
   move(x,y,8*u+i,1-u*.65);let k=[teal,black,paper,gold][i%4];
   if(i%9===0)mark(0,0,.56,k);
   else if(i%7===0)fish(0,0,.52,i,k);
   else box(-3,-8,7*cos(21*u+i),15,k);
   back()
  }
 }
}
const bonusLines=['2027 好运加满！','三 猫 送 福 ！','万 事 胜 意 ！','好 事 连 连 ！','开 心 加 倍 ！'];
function earsAndEyes(t,a,film){
 let r=ribbon(a),held=play.drag?.kind==='fish';
 let rub=play.drag?.kind==='pet',p=smooth(a,3.16,3.55);
 let age=a-play.lastFed,chew=windowAt(age,.21,.36,.72,1.02);
 let bite=windowAt(age,.04,.22,.29,.48),horn=since('horn',a),snuggle=Math.max(1-smooth(since('rub',a),.18,.82),1-smooth(since('pet',a),.56,1.32),rub?1:0);
 if(!rub)play.petWarmth=Math.max(0,play.petWarmth-play.dt*.65);
 if(!rub)play.petTilt=mix(play.petTilt,0,1-Math.exp(-5*play.dt));
 let warmth=Math.max(play.petWarmth,snuggle*.65);
 let wave=since('slap',a),slap=play.motion.filter(e=>e.k==='slap').at(-1);
 let hatAge=since('hat',a),showerAge=a-play.shower,showerJoy=windowAt(showerAge,0,.22,1.5,2.25);
 let fishNear=held?smooth(1-distance(r,play.mouth||centerMouth())/185,0,1):0;
 let watch=held||play.flick&&a-play.flick.a<.55;
 let target=watch?r:showerJoy>.1?{x:200+55*sin(t*5),y:H*.1}:hatAge<.55?{x:185,y:midY()-140}:play.look&&a-play.look.a<1.5?play.look:(a%6<2.5?r:{x:212+147*sin(t*1.7),y:midY()+52*sin(t*2.3)});
 let tx=limit((target.x-200)/125,-1,1),ty=limit((target.y-midY())/115,-1,1);
 let pose=play.track;
 const ease=(k,v,rate)=>pose[k]=mix(pose[k],v,1-Math.exp(-rate*play.dt));
 const elapsed=a-(play.motion.at(-1)?.a||0),idle=elapsed>5.8&&!play.drag&&!film;
 const cycle=Math.max(0,elapsed-5.8)%9.8;
 const steal=idle?windowAt(cycle,.25,.65,.87,1.24):0;
 if(steal>.04){tx=1;ty=-1}
 const gaze=ease('x',tx,29),vertical=ease('y',ty,26);
 tx=ease('h',tx,12);ty=ease('v',ty,12);
 let alert=ease('alert',held||steal>.2||showerJoy>.2?1:0,13),scale=scaleCat();
 let groupPhoto=windowAt(a-play.bonus,0,.51,2.81,3.5);
 let x=200+tx*(5+24*alert)*(1-chew)+play.petTilt*15*snuggle+impulse(age-.24)*13;
 let mid=midY()+sin(t*3.1)*3-19*steal+12*ty*alert+snuggle*6-16*bite-20*impulse(age-.25)-19*impulse(wave)-14*showerJoy;
 let rise=step(a,3.36,3.82);
 let y=mid+(1-pop(rise))*H*.205+groupPhoto*11;
 let rotation=.051*sin(t*2.4)+tx*.113+play.petTilt*.18*snuggle+snuggle*.07*sin(t*7.5)+impulse(age-.28)*.35;
 let xx=scale*(1-.29*groupPhoto)*(1+.11*chew*sin(age*36)-.05*alert+.07*snuggle);
 let yy=scale*(1-.29*groupPhoto)*(1-.085*chew*sin(age*36)+.037*alert+.03*sin(t*3.1)-.055*snuggle);
 if(a<3.73){
  seams(H*.601,316*(1-smooth(a,3.48,3.73)),t);
  move(0,0);c.beginPath();c.rect(-23,-10,446,H*.601+10);c.clip()
 }
 for(let j of [-1,1]){
  let sign=j>0?1:-1;
  let hx=x+sign*xx*(145+9*sin(t*4+j)),hy=y+yy*(-24+14*sin(t*3.8+j*1.42))-showerJoy*54;
  let hiFive=windowAt(wave,0,.11,.22,.48)*(slap&&(play.slapSide===j||Math.sign(slap.x-200)===j)?1:0);
  let reach=hiFive;
  if(held){
   const sameSide=tx*j>-.15;
   reach=sameSide?(.62+.26*sin(t*12+j))*alert:(.24+.18*sin(t*11+j*2))*alert*fishNear
  }
  if(j===1&&steal>0)reach=.74*steal;
  reach=ease(j>0?'right':'left',reach,20);
  let px=held||steal?r.x:slap?.x??200,py=held||steal?r.y:slap?.y??mid;
  if(slap&&wave<.42&&!held){px+=j*14;py-=18}
  if(age<.4)reach*=smooth(age,.1,.35);
  hx=limit(mix(hx,px,reach),24,376);hy=limit(mix(hy,py,reach),y-162,y+91);
  let tuck=snuggle*.62+chew*.54;
  hx=mix(hx,x+92*j*xx,tuck);hy=mix(hy,y+46*yy,tuck);
  stroke('M'+(x+j*72*scale)+' '+(y+36*scale)+' Q'+(hx+6*j)+' '+(y+67*scale)+' '+hx+' '+hy,black,35*scale);
  move(hx,hy,j*(.5+.27*sin(t*4.2)-.65*reach),scale*(1+.24*hiFive+.14*reach));paw(0,0,0,true);back()
 }
 move(x,y,rotation,xx,yy);
 let hat=pop(step(a,3.56,4.14));
 if(hat>0){
  move(0,-(1-hat)*215-92*windowAt(hatAge,.01,.2,.3,.64),impulse(a-3.81,17,4)*.35+tau*smooth(hatAge,0,.58));
  partyHat(t);back()
 }
 let smiles=snuggle>.24||horn<.42||chew>.2||wave<.21||showerJoy>.3;
 play.mouth={x:x-44*yy*sin(rotation),y:y+44*yy*cos(rotation)};
 head(t,gaze*10*(1-bite),eyes(t),0,1,smiles?1:0,{dy:7*vertical,alert:Math.min(1.4,alert+fishNear*.55),chew,pet:snuggle,blush:Math.max(warmth,chew*.6,showerJoy*.5),openMouth:fishNear,ears:.17*sin(t*6.5)*warmth+.18*impulse(wave)+.14*sin(t*12)*chew,bite});
 if(idle&&cycle>3&&cycle<5)blower(t,cycle-3);
 else blower(t,horn);back();
 if(a<3.73)back();
 if(a>3.86&&a<4.93){
  for(let j of [-1,1])ticks(200+j*152,mid-71*scale,j,scale*windowAt(a,3.86,4.11,4.52,4.93))
 }
}
function treatArt(t,a,film){
 let r=ribbon(a),enter=smooth(a,3.25,3.57),sh=.79+.21*limit((H-620)/155);
 if(a<3.25)return;
 if(a<3.39)return;
 let color=[butter,teal,paper][play.score%3];
 if(!r.eating&&!r.dragging)cord(333,H*.067+169*sh,r.x,r.y-3,(r.dragging?19:6)*sin(a*2.2));
 bait(r.x,r.y,r.size,.17*sin(t*4.8)+(r.dragging?.25:0),t,color,r.dragging&&r.x<200?-1:1);
 if(film||a<5.18||r.eating||r.dragging)return;
 if(play.drag?.kind==='pet'||since('pet',a)<1.3)return;
 const free=a-(play.motion.at(-1)?.a||0);
 if(free>7.15&&play.score%3===0){
  const tip=(free-7.15)%9.8;
  if(tip<5.35){
   const k=windowAt(tip,0,.23,5.04,5.35);
   move(85,H*.314,-.1,k);
   path('M-47 -15L41 -16L42 13L20 13L13 23L7 13L-47 14Z',black);
   type(tip<2.5?'摸摸头':'碰一下爪',-2,-1,15,paper,'sans-serif',800);
   back();return
  }
 }
 let scale=pop(step(a,5.18,5.53));
 let label=play.score%3===0?'拖鱼喂我':play.score%3===1?'再来两条':'最后一条';
 if(play.score>0&&play.score%3===0)label='再来一轮';
 move(264,H*.315,-.074,scale);
 type(label,-3,0,14.7,black,'sans-serif',800);
 stroke('M30 -2Q37 -5 43 -2L39 -7M43 -2L38 1',black,1.6);
 back();
}
function sweet(t,x,y,s,rot,tone,striped){
 move(x,y,rot,s);
 path(face,tone,black,4);
 for(let j of [-1,1]){
  move(j*75,-65,0,j,1);path('M-2 -1L32 -23L31 23Z',coral);back();
  stroke('M'+(40*j-19)+' -4q19 -24 38 0',black,7);
  spot(72*j,21,16,10,coral);
  if(striped){move(0,0,0,j,1);path('M126 -9L82 -4 126 9 M125 14L92 18 122 28',black);back()}
 }
 path('M-9 10h18L0 20Z',black);
 stroke('M-17 27Q-9 41 0 27Q10 41 17 27',black,5);
 if(striped)path('M-33 -67L-22 -39 -14 -67M-8 -69L0 -32 10 -69M18 -66L23 -42 37 -66Z',black);
 else path('M-120 -98L-61 -67Q-56 -28 -118 -30Z',black);
 back()
}
function bonus(t,b){
 if(b<0||b>3.55)return;
 
 const mid=midY(),s=scaleCat();
 happyBurst(b);
 if(printing){for(let j of [-1,1]){ticks(200+147*j,mid-83*s,j,.88);heart(200+109*j,mid-62*s,11,gold,.22*j)}}
 for(let j of [-1,1]){
  let u=pop(step(b,j>0?.18:.025,j>0?.65:.49))*(1-smooth(b,j>0?2.91:2.75,3.42));
  let x=200+j*(136+142*(1-u)),y=mid+sin(t*6+j)*8+24;
  for(let k=0;k<2;k++){
   move(x+(k?32:-32)*s,y+39*s+.8*sin(t*12),0,.53*s);
   spot(0,0,18,18,black);spot(0,0,14,15,j<0?gold:paper);
   stroke('M-5 -9v8M4 -9v8',black,2.4);back()
  }
  sweet(t,x,y,s*(.425+.023*sin(t*7+j)),j*(-.23+.1*sin(t*7)),j<0?gold:paper,j<0)
 }
 if(b<.43||b>3.17)return;
 const z=pop(step(b,.43,.76))*(1-smooth(b,2.82,3.17));
 move(200,mid-117*s,-.03,z);
 path('M-94 -18L94 -21 95 17 25 18 9 27 9 18 -94 20Z',black);
 type(bonusLines[(play.bonusIdx||0)%bonusLines.length],4,-1,20.5,paper,'sans-serif',900);back()
}
function notes(t,a){
 for(let e of play.motion){
  let age=a-e.a;if(age<0||age>1.22)continue;
  let f=age/1.22;
  if(e.k==='pet'||e.k==='rub'){
   let sign=sin(e.a*13)>0?1:-1;
   heart(limit(e.x+sign*19*sin(f*pi),25,375),e.y-91*f,17*sin(pi*sqrt(f)),e.k==='pet'?paper:gold,sign*.3)
  }else if(e.k==='bite'||e.k==='hat'){
   for(let j=-1;j<2;j++)heart(200+j*65*(1+f),midY()-28-111*f+abs(j)*12,20*sin(pi*sqrt(f)),j?paper:gold,j*.27)
  }else if(e.k==='wish'){
   for(let j=0;j<8;j++){
    let rad=tau*j/8,d=18+76*f,px=e.x+cos(rad)*d,py=e.y+sin(rad)*d+f*f*34;
    mark(px,py,(1-f)*.45,j%2?paper:gold)
   }
  }else if(e.k==='number'||e.k==='horn'||e.k==='slap'||e.k==='chase'||e.k==='shower'){
   for(let j=0;j<10;j++){
    let rad=tau*j/10,d=35+126*f,px=e.x+cos(rad)*d,py=e.y+sin(rad)*d+f*f*115;
    if(j%2)mark(px,py,(1-f)*.62,j%3?paper:gold);else fish(px,py,.7*(1-f),rad+4*f,j%3?gold:teal)
   }
  }
 }
}
function second(t,a,film){
 updatePlay(a,film);box(0,0,400,H,red);
 yearRow(t,a);
 if(a<3.39)hunt(t,a);
 if(a>=3.39){
  happyBurst(a-3.43);
  happyBurst(a-play.shower);
  earsAndEyes(t,a,film);
  if(a>3.81)word(200,H*.674,69,paper,a-3.81);
  let words=currentWish();
  let sw=wishAt>0?smooth(a-wishAt,0,.32):1;
  for(let i=0;i<words.length;i++){
   let u=wishAt>0?sw:smooth(a,4.45+i*.22,4.8+i*.22);
   if(!u)continue;
   let y=H*(film?.845:.813)+(i-(words.length-1)/2)*29;
   move(200,y+(1-u)*13);c.globalAlpha=u;
   let w=words[i];c.font='800 22px sans-serif';let sz=22*Math.min(1,346/c.measureText(w).width);
   type(w,0,0,sz,black,'sans-serif',800);back()
  }
  if(!film&&a>5.45){
   move(200,H*.876);c.globalAlpha=.68*smooth(a,5.45,5.8);
   type('· 轻点祝福换一句 ·',0,0,11.5,paper,'sans-serif',700);back()
  }
  if(film&&a>4.8){
   let r=pop(step(a,4.8,5.26));
   for(let j of [-1,1])fish(200+42*j,H*.944,.68*r,j>0?0:pi,paper);
   mark(200,H*.944,.55*r,black)
  }
 }
 if(a-play.bonus<0||a-play.bonus>3.41)treatArt(t,a,film);
 notes(t,a);bonus(t,a-play.bonus)
}

function frame(t,a,p,dx,film){
 c=cx;c.setTransform(screenCanvas.width/400,0,0,screenCanvas.height/H,0,0);
 c.globalAlpha=1;
 if(a>=0)second(t,a,film);
 if(a<1.09){
 let amt=a<0?p:mix(launchPull,1,smooth(a,0,.14));
 rippedPage(t,a,amt,dx,film);
 if(a>=0)flyingPaper(t,a,dx)
 }
 grain()
}


// A separate print pass keeps the receiver's own message, without the controls or game prompts.
let printing=false;
function keepsake(){
 const ctx=c,h=H,game=play;
 const el=document.createElement('canvas');el.width=1080;el.height=1920;
 try{
  printing=true;H=400*16/9;c=el.getContext('2d');
  c.scale(2.7,2.7);
  play=idlePose();play.dt=1/30;play.score=3;play.bonus=9.15;play.bonusIdx=0;
  second(12.75,10.75,true);grain();
  return el.toDataURL('image/jpeg',.97)
 }finally{
  H=h;play=game;c=ctx;printing=false
 }
}
$('#snap').onclick=()=>{
 const img=$('#portrait');img.src=keepsake();
 $('#savepic').href=img.src;
 $('#memory').showModal()
};
$('#done').onclick=()=>$('#memory').close();
$('#memory').addEventListener('close',()=>{
 $('#portrait').removeAttribute('src');$('#savepic').removeAttribute('href')
})


const fallbackBase='https://midnight-paws-2027.craftybass4097.chatgpt.site/tear/';
const base=(location.protocol==='http:'||location.protocol==='https:')?(location.origin+location.pathname):fallbackBase;
let personal=null;
function readNote(){personal=null;
try{
 let lines=(location.hash.startsWith('#~')?new TextDecoder().decode(Uint8Array.from(atob(location.hash.slice(2).replace(/-/g,'+').replace(/_/g,'/')),v=>v.charCodeAt(0))):decodeURIComponent(location.hash.slice(1))).split('\n').map(s=>Array.from(s.trim()).slice(0,14).join('')).filter(Boolean).slice(0,2);
 if(lines.length)personal=lines
}catch{}
}
readNote();
addEventListener('hashchange',()=>{readNote();$('#replay').click()});
function shareUrl(){
 let words=[$('#one').value,$('#two').value].map(s=>s.trim()).filter(Boolean).join('\n');
 return base+(words?'#~'+btoa(String.fromCharCode(...new TextEncoder().encode(words))).replaceAll('+','-').replaceAll('/','_').replaceAll('=',''):'')
}
function poster(url=base){
 const el=document.createElement('canvas');el.width=1080;el.height=1920;
 let keep=c,oldH=H;c=el.getContext('2d');H=760;
 c.scale(2.7,2.7);box(0,0,400,720,paper);
 H=710;move(22,6,0,.89);first(.22,-1,0,0,false,true);mark(356,24,.76,red);back();grain();
 let q=qrcode(0,'M');q.addData(url);q.make();let n=q.getModuleCount(),sz=Math.floor(330/(n+8)),w=(n+8)*sz;
 c.resetTransform();let x=Math.floor((1080-w)/2),y=Math.floor(1680-w/2);
 c.fillStyle='#f8efd9';c.beginPath();c.roundRect(x,y,w,w,16);c.fill();
 c.fillStyle='#181614';for(let j=0;j<n;j++)for(let k=0;k<n;k++)if(q.isDark(j,k))c.fillRect(x+(4+k)*sz,y+(4+j)*sz,sz,sz);
 c.scale(2.7,2.7);type('长按识别',76,621,17,black,'sans-serif',800);type('拽我一下',324,621,17,black,'sans-serif',800);
 c=keep;H=oldH;return el.toDataURL('image/jpeg',.95)
}
function resetDialog(){
 $('#letter img').removeAttribute('src');$('#form').hidden=false;$('#card').textContent='生成海报';$('#note').textContent=''
}
$('#native').hidden=!navigator.share;
$('#share').onclick=()=>{resetDialog();$('#letter').showModal()};
$('#card').onclick=()=>{
 if($('#form').hidden)return resetDialog();
 $('#letter img').src=poster(shareUrl());$('#form').hidden=true;$('#card').textContent='改祝福';$('#note').textContent='长按保存海报，发给朋友扫码'
};
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(shareUrl());$('#note').textContent='已复制，发给朋友吧！'}catch{prompt('复制互动链接',shareUrl())}};
$('#native').onclick=async()=>{try{await navigator.share({title:'2027 新年惊喜',text:'帮你寄了一只小黑猫，拽一下拆开 2027！',url:shareUrl()})}catch(e){if(e.name!=='AbortError')$('#note').textContent='请复制链接分享'}};
$('#close').onclick=()=>$('#letter').close();
addEventListener('resize',()=>{if(!manual)resize()});
idx=Math.floor(Math.random()*wishes.length);resize();loaded=true;render();