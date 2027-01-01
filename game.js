(() => {
const canvas=document.getElementById('scene'),ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
let W=1280,H=720,scale=1,started=false,paused=false,sceneMode='room',dialog=null,near=null,keys={},touch={},running=false;
let player={x:640,y:410,speed:150,stamina:100,face:'down'};
let clues=new Set(),opened=false,wardrobeOpened=false,boxSolved=false,photoSeen=false,clockSeen=false,noteSeen=false,phoneRead=false,ending=false;
const objects=[
{id:'bed',x:220,y:190,w:250,h:150,name:'Кровать',desc:'Постель смята. На подушке остался едва заметный след, будто здесь недавно кто-то лежал.',action:'Осмотреть'},
{id:'wardrobe',x:880,y:190,w:190,h:235,name:'Шкаф',desc:'Старый деревянный шкаф. На внутренней стороне дверцы видны царапины. Кажется, он не заперт.',action:'Открыть'},
{id:'desk',x:590,y:150,w:220,h:110,name:'Письменный стол',desc:'На столе стоит старый компьютер. Экран мерцает, хотя кабель питания не подключён.',action:'Осмотреть'},
{id:'clock',x:560,y:80,w:80,h:65,name:'Часы',desc:'Стрелки остановились на 04:04. Под стеклом застряла маленькая красная нитка.',action:'Осмотреть'},
{id:'photo',x:720,y:280,w:70,h:55,name:'Фотография',desc:'На фотографии две девочки. Лицо одной из них выцарапано. На обороте написано: «14.09. Не забудь».',action:'Перевернуть'},
{id:'box',x:950,y:490,w:100,h:75,name:'Шкатулка',desc:'Небольшая шкатулка с четырёхзначным кодовым замком.',action:'Открыть'},
{id:'door',x:640,y:625,w:125,h:35,name:'Входная дверь',desc:'Дверь не открывается. На замке четыре вращающихся диска. Из-за двери доносится три тихих удара.',action:'Проверить'},
{id:'window',x:280,y:70,w:180,h:30,name:'Окно',desc:'За окном только дождь и тёмные силуэты домов. На стекле кто-то вывел пальцем цифры: 04:04.',action:'Осмотреть'},
{id:'phone',x:490,y:450,w:45,h:35,name:'Телефон',desc:'На экране одно сообщение от неизвестного номера: «Не открывай дверь, когда услышишь своё имя».',action:'Прочитать'}
];
const clueData={
clock:{title:'Остановившиеся часы',text:'Часы застыли на 04:04. Это не случайное время: оно повторяется в других предметах комнаты.'},
photo:{title:'Фотография сестёр',text:'На обороте фотографии дата 14.09. и фраза «Не забудь». Лицо одной девочки намеренно испорчено.'},
note:{title:'Записка из шкафа',text:'На бумаге: «Она всегда смотрела на часы в 04:04. День, когда всё началось, спрятан там, где время остановилось». Внизу — четыре символа: ◇ ○ | ◇.'},
phone:{title:'Сообщение',text:'«Не открывай дверь, когда услышишь своё имя». Отправитель не указан.'}
};
function resize(){const dpr=Math.min(devicePixelRatio||1,2);W=1280;H=720;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);scale=Math.min(innerWidth/W,innerHeight/H);canvas.style.width=(W*scale)+'px';canvas.style.height=(H*scale)+'px';canvas.style.position='absolute';canvas.style.left=((innerWidth-W*scale)/2)+'px';canvas.style.top=((innerHeight-H*scale)/2)+'px'}
addEventListener('resize',resize);resize();
function draw(){ctx.clearRect(0,0,W,H);ctx.fillStyle='#130e14';ctx.fillRect(0,0,W,H);
 // room walls and floor
 const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#33202a');grad.addColorStop(.12,'#211720');grad.addColorStop(1,'#100d13');ctx.fillStyle=grad;ctx.fillRect(70,45,1140,625);
 ctx.strokeStyle='#70404b';ctx.lineWidth=12;ctx.strokeRect(70,45,1140,625);
 // floorboards
 for(let y=480;y<660;y+=32){ctx.strokeStyle='#382630';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(80,y);ctx.lineTo(1200,y);ctx.stroke()}
 for(let x=100;x<1200;x+=145){ctx.strokeStyle='#261b25';ctx.beginPath();ctx.moveTo(x,480);ctx.lineTo(x-25,660);ctx.stroke()}
 // window
 ctx.fillStyle='#090c16';ctx.fillRect(250,55,210,125);ctx.fillStyle='#263047';ctx.fillRect(258,63,194,109);ctx.strokeStyle='#9b5266';ctx.lineWidth=5;ctx.strokeRect(250,55,210,125);ctx.beginPath();ctx.moveTo(355,58);ctx.lineTo(355,178);ctx.moveTo(253,115);ctx.lineTo(457,115);ctx.stroke();
 for(let i=0;i<35;i++){let x=260+(i*47)%185,y=65+(i*29)%100;ctx.strokeStyle='#9bb4c455';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-7,y+16);ctx.stroke()}
 // bed
 furniture(155,165,290,190,'#4a3038');ctx.fillStyle='#9b7c83';ctx.fillRect(177,183,245,150);ctx.fillStyle='#d4c1c1';ctx.fillRect(190,194,92,50);ctx.fillStyle='#4b2937';ctx.fillRect(177,250,245,82);ctx.fillStyle='#b38c98';ctx.fillRect(177,250,245,9);label('КРОВАТЬ',300,350);
 // wardrobe
 furniture(850,145,220,285,'#54333a');ctx.fillStyle='#6c4246';ctx.fillRect(862,157,96,260);ctx.fillRect(962,157,96,260);ctx.strokeStyle='#b17a7c';ctx.lineWidth=3;ctx.strokeRect(862,157,96,260);ctx.strokeRect(962,157,96,260);ctx.fillStyle='#c49a7e';ctx.beginPath();ctx.arc(946,286,5,0,7);ctx.arc(974,286,5,0,7);ctx.fill();ctx.strokeStyle='#291b22';ctx.beginPath();ctx.moveTo(960,160);ctx.lineTo(960,415);ctx.stroke();label('ШКАФ',960,440);
 // desk and computer
 furniture(550,130,245,120,'#53333a');ctx.fillStyle='#171923';ctx.fillRect(620,95,110,75);ctx.strokeStyle='#9a6875';ctx.strokeRect(620,95,110,75);ctx.fillStyle='#b82b4b';ctx.fillRect(630,105,90,55);ctx.fillStyle='#f1a0ad';ctx.font='13px monospace';ctx.fillText('04:04',649,137);ctx.fillStyle='#6a464c';ctx.fillRect(665,170,20,45);label('СТОЛ',670,265);
 // clock
 ctx.fillStyle='#d0bba2';ctx.beginPath();ctx.arc(600,75,31,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#4d3038';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle='#41212e';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(600,75);ctx.lineTo(600,54);ctx.moveTo(600,75);ctx.lineTo(618,75);ctx.stroke();ctx.fillStyle='#4b2937';ctx.font='11px serif';ctx.fillText('04:04',580,117);
 // photo frame
 ctx.fillStyle='#9c7b5d';ctx.fillRect(710,280,90,70);ctx.fillStyle='#d8c6b2';ctx.fillRect(716,286,78,58);ctx.fillStyle='#44313a';ctx.beginPath();ctx.arc(740,305,9,0,7);ctx.arc(770,305,9,0,7);ctx.fill();ctx.fillRect(730,314,20,20);ctx.fillRect(760,314,20,20);ctx.strokeStyle='#a41f43';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(765,290);ctx.lineTo(780,320);ctx.stroke();label('ФОТО',755,365);
 // box
 ctx.fillStyle='#70434b';ctx.fillRect(910,480,100,70);ctx.strokeStyle='#b27a82';ctx.lineWidth=4;ctx.strokeRect(910,480,100,70);ctx.fillStyle='#2a1b25';ctx.fillRect(945,506,30,18);ctx.fillStyle='#e0b68d';ctx.fillRect(958,510,5,10);label('ШКАТУЛКА',960,568);
 // phone
 ctx.fillStyle='#17151c';roundRect(475,430,52,78,7);ctx.fill();ctx.strokeStyle='#a35a70';ctx.stroke();ctx.fillStyle='#d6c8c4';ctx.font='9px monospace';ctx.fillText('1 NEW',484,463);label('ТЕЛЕФОН',500,522);
 // door
 ctx.fillStyle='#4b2c35';ctx.fillRect(585,615,110,55);ctx.strokeStyle='#a66b77';ctx.strokeRect(585,615,110,55);ctx.fillStyle='#d5ad7b';ctx.beginPath();ctx.arc(680,646,4,0,7);ctx.fill();label('ВЫХОД',640,608);
 // rug
 ctx.fillStyle='#3a1b2b';ctx.beginPath();ctx.ellipse(640,480,190,75,0,0,7);ctx.fill();ctx.strokeStyle='#8a3b52';ctx.lineWidth=2;ctx.stroke();
 // player
 drawPlayer(player.x,player.y);
 // interaction glows
 if(near){ctx.strokeStyle='#f05b78';ctx.lineWidth=3;ctx.setLineDash([7,5]);ctx.strokeRect(near.x-5,near.y-5,near.w+10,near.h+10);ctx.setLineDash([])}
 // red light pulse
 const pulse=(Math.sin(Date.now()/850)+1)/2;ctx.fillStyle=`rgba(110,10,40,${.025+pulse*.045})`;ctx.fillRect(70,45,1140,625);
}
function furniture(x,y,w,h,c){ctx.fillStyle='#08060988';ctx.fillRect(x+9,y+12,w,h);ctx.fillStyle=c;ctx.fillRect(x,y,w,h);ctx.strokeStyle='#93616b';ctx.lineWidth=3;ctx.strokeRect(x,y,w,h)}
function label(t,x,y){ctx.font='10px Manrope';ctx.textAlign='center';ctx.fillStyle='#c5aeb8';ctx.fillText(t,x,y);ctx.textAlign='left'}
function roundRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function drawPlayer(x,y){ctx.save();ctx.translate(x,y);ctx.fillStyle='#08060988';ctx.beginPath();ctx.ellipse(0,16,19,8,0,0,7);ctx.fill();ctx.fillStyle='#16121b';ctx.beginPath();ctx.ellipse(0,0,13,17,0,0,7);ctx.fill();ctx.fillStyle='#a51f43';ctx.beginPath();ctx.roundRect(-12,-8,24,24,7);ctx.fill();ctx.fillStyle='#171018';ctx.beginPath();ctx.arc(0,-16,11,0,7);ctx.fill();ctx.fillStyle='#09070b';ctx.beginPath();ctx.ellipse(0,-21,12,8,0,Math.PI,7);ctx.fill();ctx.fillStyle='#e45b78';ctx.fillRect(3,-17,3,2);ctx.restore()}
function screenToWorld(clientX,clientY){const r=canvas.getBoundingClientRect();return {x:(clientX-r.left)/r.width*W,y:(clientY-r.top)/r.height*H}}
function nearest(){let best=null,dist=999;for(const o of objects){const d=Math.hypot(player.x-(o.x+o.w/2),player.y-(o.y+o.h/2));if(d<Math.max(o.w,o.h)*.7+45&&d<dist){best=o;dist=d}}return best}
function toast(t){$('toast').textContent=t;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2400)}
function addClue(id){if(!clues.has(id)){clues.add(id);$('clueCount').textContent=clues.size+'/3';renderClues();save();toast('Новая запись добавлена в дневник')}}
function renderClues(){const el=$('clueList');el.innerHTML='';if(!clues.size){el.innerHTML='<div class="empty">Пока пусто. Исследуй комнату и внимательно осматривай предметы.</div>';return}for(const id of clues){const c=clueData[id];const d=document.createElement('div');d.className='clue';d.innerHTML='<strong>'+c.title+'</strong><p>'+c.text+'</p>';el.appendChild(d)}}
function openInteraction(o){if(!o)return;dialog=o;$('interactionTitle').textContent=o.name;$('interactionBody').textContent=o.desc;$('interactionActions').innerHTML='';const b=document.createElement('button');b.className='primary';b.textContent=o.action;b.onclick=()=>interact(o);$('interactionActions').appendChild(b);$('interaction').classList.remove('hidden')}
function closeInteraction(){$('interaction').classList.add('hidden');dialog=null}
function interact(o){closeInteraction();
 if(o.id==='wardrobe'){wardrobeOpened=true;$('firstPerson').classList.remove('hidden');$('wardrobeText').textContent=noteSeen?'Внутри осталась только коробка.':'На нижней полке лежит сложенная бумага. На ней видны странные символы.';save()}
 else if(o.id==='clock'){clockSeen=true;addClue('clock');toast('04:04. Это время повторяется…')}
 else if(o.id==='photo'){photoSeen=true;addClue('photo');toast('Дата 14.09. Почему лицо выцарапано?')}
 else if(o.id==='phone'){phoneRead=true;addClue('phone');toast('Сообщение сохранено в дневнике')}
 else if(o.id==='box'){if(!clues.has('note'))toast('На шкатулке четыре цифры. Нужны подсказки.');$('puzzle').classList.remove('hidden')}
 else if(o.id==='door'){if(boxSolved){finish()}else toast('Замок не поддаётся. Кажется, нужен код.')}
 else if(o.id==='window'){toast('На запотевшем стекле проступает: 04:04')}
 else if(o.id==='desk'){toast('На экране мигает одна строка: USER: YUMI')}
 else if(o.id==='bed'){toast('Под подушкой — длинный чёрный волос.')}
}
function save(){const data={player,clues:[...clues],opened,wardrobeOpened,boxSolved,photoSeen,clockSeen,noteSeen,phoneRead};localStorage.setItem('room404_ch1',JSON.stringify(data))}
function load(){try{const d=JSON.parse(localStorage.getItem('room404_ch1')||'null');if(!d)return;player=d.player||player;clues=new Set(d.clues||[]);opened=d.opened||false;wardrobeOpened=d.wardrobeOpened||false;boxSolved=d.boxSolved||false;photoSeen=d.photoSeen||false;clockSeen=d.clockSeen||false;noteSeen=d.noteSeen||false;phoneRead=d.phoneRead||false;$('clueCount').textContent=clues.size+'/3';renderClues()}catch(e){}}
function finish(){ending=true;$('endingText').textContent=clues.size>=3?'Ты собрала все три улики. За дверью раздался тихий стук. Три раза. На экране телефона появилось новое сообщение: «Акира, не открывай. Я всё ещё внутри».':'За дверью раздался тихий стук. Три раза. На экране телефона появилось новое сообщение: «Акира, не открывай. Я всё ещё внутри».';$('endingScreen').classList.remove('hidden');save()}
function update(dt){if(!started||paused||sceneMode!=='room'||dialog||!$('firstPerson').classList.contains('hidden')||!$('puzzle').classList.contains('hidden')||!$('journal').classList.contains('hidden'))return;
 let dx=0,dy=0;if(keys.ArrowLeft||keys.a||touch.left)dx--;if(keys.ArrowRight||keys.d||touch.right)dx++;if(keys.ArrowUp||keys.w||touch.up)dy--;if(keys.ArrowDown||keys.s||touch.down)dy++;
 const moving=dx||dy;running=(keys.Shift||touch.run)&&player.stamina>0&&moving;let speed=running?player.speed*1.55:player.speed;if(moving){const len=Math.hypot(dx,dy);player.x+=dx/len*speed*dt;player.y+=dy/len*speed*dt;player.x=Math.max(110,Math.min(1170,player.x));player.y=Math.max(105,Math.min(610,player.y));if(running)player.stamina=Math.max(0,player.stamina-25*dt);else player.stamina=Math.min(100,player.stamina+18*dt)}else player.stamina=Math.min(100,player.stamina+20*dt);
 near=nearest();if(near){$('hint').textContent='E · '+near.name;$('hint').classList.add('show')}else $('hint').classList.remove('show');
 $('objective').textContent=boxSolved?'Найди выходную дверь.':clues.size>=2?'Сопоставь подсказки и открой шкатулку.':'Исследуй комнату и найди подсказки.';
}
let last=0;function loop(t){let dt=Math.min((t-last)/1000||0,.04);last=t;update(dt);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
addEventListener('keydown',e=>{keys[e.key]=true;keys[e.key.toLowerCase()]=true;if(e.key==='e'||e.key==='E'){if(dialog)interact(dialog);else if(near)openInteraction(near)}if(e.key==='Escape'){if(!started)return;togglePause()}});
addEventListener('keyup',e=>{keys[e.key]=false;keys[e.key.toLowerCase()]=false});
canvas.addEventListener('pointerdown',e=>{const p=screenToWorld(e.clientX,e.clientY);let o=objects.find(o=>p.x>=o.x-12&&p.x<=o.x+o.w+12&&p.y>=o.y-12&&p.y<=o.y+o.h+12);if(o){const d=Math.hypot(player.x-(o.x+o.w/2),player.y-(o.y+o.h/2));if(d>Math.max(o.w,o.h)*.7+45){player.x=o.x+o.w/2;player.y=o.y+o.h/2+65}else openInteraction(o)}});
$('startBtn').onclick=()=>{$('startScreen').classList.add('hidden');started=true;toast('Телефон вибрирует. Одно новое сообщение…');setTimeout(()=>{if(!phoneRead)toast('«Не открывай дверь, когда услышишь своё имя»')},1700)};
$('journalBtn').onclick=()=>{$('journal').classList.remove('hidden');renderClues()};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).classList.add('hidden'));
$('takeNote').onclick=()=>{noteSeen=true;addClue('note');$('wardrobeText').textContent='Записка у тебя. На ней: «Она всегда смотрела на часы в 04:04. День, когда всё началось, спрятан там, где время остановилось». Внизу четыре символа.';$('takeNote').textContent='Записка взята';$('takeNote').disabled=true;save();toast('Записка добавлена в дневник')};
$('leaveWardrobe').onclick=()=>$('firstPerson').classList.add('hidden');
$('submitCode').onclick=()=>{const v=$('codeInput').value.trim();if(v==='1409'){boxSolved=true;$('puzzleFeedback').textContent='Щёлк. Замок открылся. Внутри лежит старый ключ.';toast('Шкатулка открыта. Получен ключ.');save();setTimeout(()=>$('puzzle').classList.add('hidden'),1200)}else $('puzzleFeedback').textContent='Не подходит. Проверь дату на фотографии и другие подсказки.'};
$('pauseBtn').onclick=togglePause;$('resumeBtn').onclick=togglePause;$('restartPause').onclick=restart;$('restartBtn').onclick=restart;
function togglePause(){if(!started)return;paused=!paused;$('pauseScreen').classList.toggle('hidden',!paused)}
function restart(){localStorage.removeItem('room404_ch1');location.reload()}
$('mobileInteract').onclick=()=>{if(dialog)interact(dialog);else if(near)openInteraction(near)};
$('mobileRun').onpointerdown=()=>touch.run=true;$('mobileRun').onpointerup=()=>touch.run=false;$('mobileRun').onpointerleave=()=>touch.run=false;
document.querySelectorAll('[data-dir]').forEach(b=>{const d=b.dataset.dir;b.onpointerdown=e=>{e.preventDefault();touch[d]=true};['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>touch[d]=false))});
load();
})();