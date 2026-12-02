(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const card = byId('card'), canvas = byId('gift'), dessert = byId('dessert');
  const action = byId('action'), touch = byId('touch'), sound = byId('sound'), score = byId('score');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let step = 0, giftPosition = 0, busy = false, audioAllowed = true;
  const scenes = [
    ['亲爱的舅妈','来拆礼物啦','今天的这份小惊喜，留给您亲手打开。','拉开彩带'],
    ['送给今天的寿星','彩带松开啦','轻轻掀开盒盖，看看里面藏着什么。','打开礼盒'],
    ['舅妈，生日快乐','先许个愿吧','这块草莓蛋糕，第一口留给您。','点一下，吹蜡烛'],
    ['愿您的心愿成真','还藏了一封信','最后这份心意，想悄悄说给您听。','读生日信']
  ];
  function showText() {
    const [salute,title,message,button] = scenes[step];
    byId('salute').textContent=salute;
    const bang=document.createElement('span'); bang.textContent='！';
    byId('heading').replaceChildren(document.createTextNode(title),bang);
    byId('message').textContent=message;
    action.textContent=button; touch.setAttribute('aria-label',button);
  }
  function lock(state) { busy=state; action.disabled=state; touch.disabled=state; }
  function draw() { if(!canvas.hidden) window.drawGift(canvas,giftPosition,performance.now()/1000); }
  function animateGift(end,duration) {
    return new Promise(resolve=>{
      const start=performance.now(), initial=giftPosition;
      function tick(now) {
        const t=reduce.matches?1:Math.min(1,(now-start)/duration);
        giftPosition=initial+(end-initial)*t; draw();
        if(t<1)requestAnimationFrame(tick);else resolve();
      }
      requestAnimationFrame(tick);
    });
  }
  function burst() {
    if(reduce.matches)return;
    const field=byId('confetti'); field.replaceChildren();
    for(let i=0;i<30;i++){
      const el=document.createElement('i'),angle=(i+.3)/30*Math.PI*2;
      const radius=95+(i*47)%100;
      el.style.setProperty('--dx',Math.round(Math.cos(angle)*radius)+'px');
      el.style.setProperty('--dy',Math.round(Math.sin(angle)*radius-24)+'px');
      el.style.setProperty('--r',(i*63)+'deg');
      el.style.setProperty('--c',['#ad3049','#fff7dd','#dfa84d','#7194aa'][i%4]);
      el.style.animationDelay=(i%4)*30+'ms';field.appendChild(el);
    }
    setTimeout(()=>field.replaceChildren(),1550);
  }
  function soundState() {
    const on=!score.paused;
    sound.setAttribute('aria-pressed',String(on));
    sound.setAttribute('aria-label',on?'暂停音乐':'播放音乐');
  }
  function startSound(){ if(score.ended)score.currentTime=0; score.play().catch(soundState); }
  score.volume=.62;
  sound.onclick=()=>{if(score.paused){audioAllowed=true;startSound()}else{audioAllowed=false;score.pause()}};
  ['play','pause','ended'].forEach(name=>score.addEventListener(name,soundState));
  function showLetter(){
    byId('play').hidden=true;byId('letter').hidden=false;card.dataset.scene='letter';
    byId('letterTitle').focus({preventScroll:true});window.scrollTo(0,0);
  }
  async function advance(){
    if(busy||step>3)return;
    lock(true);
    try{
      if(step===0){
        if(audioAllowed&&score.paused)startSound();
        await animateGift(1,720);step=1;
      }else if(step===1){
        await animateGift(2,840);burst();
        canvas.hidden=true;dessert.hidden=false;card.dataset.scene='cake';step=2;
      }else if(step===2){
        dessert.classList.add('wished');burst();step=3;
      }else{
        step=4;showLetter();return;
      }
      showText();
    }finally{lock(false)}
  }
  action.onclick=advance;touch.onclick=advance;
  let startX=null;
  touch.addEventListener('pointerdown',e=>{startX=e.clientX});
  touch.addEventListener('pointercancel',()=>{startX=null});
  touch.addEventListener('pointerup',e=>{
    if(step===0&&startX!==null&&Math.abs(e.clientX-startX)>28)advance();startX=null;
  });
  byId('again').onclick=()=>{
    step=0;giftPosition=0;score.pause();score.currentTime=0;
    byId('letter').hidden=true;byId('play').hidden=false;card.dataset.scene='gift';
    dessert.classList.remove('wished');dessert.hidden=true;canvas.hidden=false;
    lock(false);showText();draw();window.scrollTo(0,0);action.focus({preventScroll:true});
  };
  showText();draw();window.addEventListener('resize',draw);
})();
