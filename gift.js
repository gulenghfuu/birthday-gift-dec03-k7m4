(() => {
  'use strict';
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => { n = clamp(n); return n*n*(3-2*n); };
  const paths = new Map();
  function path(d) {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    return paths.get(d);
  }
  function drawGift(canvas, progress = 0, time = 0) {
    const ctx = canvas.getContext('2d');
    const px = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 340, h = canvas.clientHeight || 260;
    if (canvas.width !== Math.round(w*px) || canvas.height !== Math.round(h*px)) {
      canvas.width = Math.round(w*px); canvas.height = Math.round(h*px);
    }
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const scale = Math.min(canvas.width/340,canvas.height/260);
    ctx.setTransform(scale,0,0,scale,(canvas.width-340*scale)/2,(canvas.height-260*scale)/2);
    ctx.lineJoin='round'; ctx.lineCap='round';
    const loose=ease(progress), open=ease(progress-1);
    const jiggle=Math.sin(loose*Math.PI)*Math.sin(loose*Math.PI*5);
    const gradient=(x1,y1,x2,y2,stops)=>{
      const g=ctx.createLinearGradient(x1,y1,x2,y2);
      stops.forEach(([at,c])=>g.addColorStop(at,c)); return g;
    };
    const fill=(d,style)=>{ctx.fillStyle=style;ctx.fill(path(d));};
    const stroke=(d,style,width=1)=>{ctx.strokeStyle=style;ctx.lineWidth=width;ctx.stroke(path(d));};
    const red=(x1,y1,x2,y2)=>gradient(x1,y1,x2,y2,[[0,'#98213b'],[.18,'#c92e49'],[.43,'#fc6774'],[.56,'#dc3655'],[.84,'#bb2545'],[1,'#8e213c']]);
    const rim=gradient(50,86,272,144,[[0,'#f6dfaa'],[.49,'#fff1d1'],[.62,'#dfc38a'],[1,'#fff0ca']]);
    const left='M61 116 L183 157 L183 237 Q182 240 178 238 L65 197 Q61 195 61 191 Z';
    const right='M183 157 L273 109 L273 187 Q273 190 269 193 L186 237 Q183 239 183 237 Z';
    const floor='M61 116 L149 70 L273 109 L183 157 Z';
    const shadow=(x,y,rx,ry,opacity)=>{
      ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
      const grad=ctx.createRadialGradient(0,0,.02,0,0,1);
      grad.addColorStop(0,'rgba(32,57,77,'+opacity+')');grad.addColorStop(1,'rgba(32,57,77,0)');
      ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore();
    };
    shadow(174,230,120,22,.21);
    shadow(180,231,83,9,.12);
    ctx.save();ctx.translate(170,213);ctx.rotate(jiggle*.023);ctx.translate(-170,-213);
    fill(left,gradient(63,125,182,222,[[0,'#fff4d9'],[.45,'#fae9c5'],[1,'#dac39a']]));
    fill(right,gradient(180,155,274,201,[[0,'#dcc195'],[.4,'#eee0c1'],[1,'#bea886']]));
    // Gold foil stars are printed in the planes of each side.
    function printFace(d,matrix,variant){
      ctx.save();ctx.clip(path(d));ctx.transform(...matrix);
      for(let row=0;row<5;row++)for(let col=0;col<7;col++){
        const x=col*24+(row%2)*12, y=row*24+8;
        ctx.save();ctx.translate(x,y);const size=(row+col)%3===0?1:.62;ctx.scale(size,size);
        fill('M0 -3.1 Q.7 -.6 2.8 0 Q.7 .5 0 3.4 Q-.5 .7 -2.7 0 Q-.6 -.6 0 -3.1Z',variant?'#b78d56':'#ca9e62');ctx.restore();
      }
      ctx.restore();
    }
    printFace(left,[1,.35,0,1,58,121],false);
    printFace(right,[.8,-.42,0,1,183,165],true);
    fill('M113 139 L137 147 L137 223 L113 214Z',red(111,180,138,179));
    stroke('M116 141 L116 214 M134 147 L134 221','#f685846b',.7);
    fill('M218 141 L236 131 L236 209 L218 219Z',red(216,166,240,166));
    stroke('M220 143 L220 216 M234 135 L234 209','#ee787b78',.7);
    stroke('M64 192 L178 234 M186 233 L270 189','#fff8d694',.9);
    fill(floor,rim);
    fill('M69 117 L150 75 L265 110 L183 151Z',gradient(165,78,179,153,[[0,'#916e50'],[.45,'#c39262'],[1,'#f6cc8b']]));
    if(open>0){
      ctx.save();ctx.globalAlpha=open;const light=ctx.createRadialGradient(171,112,1,171,112,74);
      light.addColorStop(0,'#fff5bc');light.addColorStop(.3,'#ffe7a5d9');light.addColorStop(1,'#ffe79800');
      ctx.translate(171,112);ctx.scale(1,.6);ctx.translate(-171,-112);ctx.fillStyle=light;ctx.fillRect(80,15,190,190);ctx.restore();
      for(let i=0;i<11;i++){
        const phase=(time*.24+i*.23)%1;
        const x=107+(i*37)%126+Math.sin(phase*4+i)*6;
        const y=118-phase*64;
        ctx.save();ctx.globalAlpha=open*Math.sin(phase*Math.PI)*.82;ctx.translate(x,y);
        ctx.scale(i%3===0?1:.68,i%3===0?1:.68);
        fill('M0 -4 Q.8 -.6 3.2 0 Q.8 .8 0 4 Q-.7 .8 -3.2 0 Q-.8 -.6 0 -4Z','#fff2b4');ctx.restore();
      }
    }
    // The lid, its bands and the tied bow lift together.
    ctx.save();
    ctx.translate(14*open,-81*open);ctx.translate(168,102);ctx.rotate(-.14*open);ctx.translate(-168,-102);
    ctx.globalAlpha=1-open*.52;
    fill('M54 106 L183 149 L183 166 L55 122 Q53 121 53 119Z',gradient(86,104,95,152,[[0,'#ffefd0'],[.39,'#fff5df'],[.75,'#ead4aa'],[1,'#d9bf91']]));
    fill('M183 149 L280 98 L280 113 Q280 115 277 117 L183 166Z',gradient(209,123,246,152,[[0,'#fff0ce'],[.62,'#dac398'],[1,'#c4ab88']]));
    fill('M53 105 L149 57 Q150 56 152 56.5 L279 97 Q282 98 279 100 L183 151 L54 108 Q51 107 53 105Z',gradient(82,61,247,145,[[0,'#fff4d9'],[.53,'#fff8df'],[1,'#eedbb6']]));
    fill('M101 80 L121 70 L245 111 L226 122Z',red(118,68,123,89));
    fill('M112 127 L137 136 L232 84 L207 76Z',red(146,113,138,96));
    fill('M112 127 L137 136 L137 150 L112 142Z',red(111,143,138,142));
    fill('M226 122 L245 111 L245 126 L226 136Z',red(222,126,245,128));
    stroke('M54 108 L183 151 L279 100','#fff8d59c',1.1);
    stroke('M57 122 L183 165 L278 115','#aa80514f',1);
    // The exposed swallows of ribbon curl in reverse directions as the knot loosens.
    ctx.save();ctx.translate(-loose*17,loose*2);ctx.rotate(-loose*.015);
    fill('M169 99 C152 101 150 116 130 123 C112 129 96 123 85 128 C79 132 80 144 68 153 L86 153 L91 169 C102 160 98 145 108 140 C121 135 135 140 148 130 C160 121 166 109 174 104Z',gradient(119,105,128,159,[[0,'#862039'],[.23,'#e8465d'],[.42,'#ff7a80'],[.56,'#dc3755'],[.75,'#a92342'],[1,'#e0445b']]));
    stroke('M168 103 C147 113 144 129 121 130 S94 131 86 151','#ffb3a997',.9);ctx.restore();
    ctx.save();ctx.translate(loose*20,-loose*3);
    fill('M168 99 C182 95 195 102 208 98 C230 92 231 78 245 76 C251 75 258 77 270 70 L269 82 L280 85 C263 98 254 88 246 93 C236 98 233 116 214 118 C193 120 184 103 167 107Z',gradient(218,83,221,119,[[0,'#a42644'],[.26,'#f96c77'],[.42,'#f95a70'],[.66,'#c32d4a'],[1,'#8f203d']]));
    stroke('M179 102 C199 101 210 116 226 104 S241 79 260 84','#ff919da1',1);ctx.restore();
    // Each bow loop has an outer silk sheet and a darker folded interior.
    ctx.save();ctx.translate(167,100);ctx.rotate(-loose*.18);ctx.scale(1-loose*.13,1-loose*.42);ctx.translate(-167,-100);
    fill('M167 98 C153 73 124 38 97 33 C81 30 73 37 72 48 C69 64 85 76 99 82 C121 91 142 93 166 106Z',gradient(105,31,96,90,[[0,'#9f213d'],[.15,'#ec4b60'],[.34,'#ff7b82'],[.48,'#df3c55'],[.72,'#bf2548'],[1,'#8d203c']]));
    fill('M78 49 C78 40 88 40 98 47 C118 59 131 84 157 96 C129 87 106 84 91 73 C82 66 76 58 78 49Z',gradient(80,51,141,90,[[0,'#721932'],[.4,'#a32140'],[.66,'#c2304c'],[1,'#7e1832']]));
    fill('M81 42 C96 36 114 53 131 73 C142 86 154 93 165 98 C151 79 124 45 99 35 C89 32 83 35 81 42Z',gradient(97,34,114,69,[[0,'#ff7a83'],[.36,'#ec455e'],[1,'#c12b49']]));
    stroke('M76 43 C81 26 109 30 133 57 C145 70 157 89 166 97','#ff9e9a',1.1);
    stroke('M83 63 C95 77 123 82 142 88','#ef536728',1.4);
    ctx.restore();
    ctx.save();ctx.translate(171,99);ctx.rotate(loose*.16);ctx.scale(1-loose*.11,1-loose*.39);ctx.translate(-171,-99);
    fill('M169 99 C178 79 193 49 216 34 C235 22 250 25 254 37 C260 54 243 69 232 76 C211 89 191 96 174 106Z',gradient(219,25,237,82,[[0,'#9a203b'],[.17,'#f15466'],[.36,'#ff8586'],[.49,'#df3c55'],[.74,'#ae2243'],[1,'#8b1d39']]));
    fill('M246 39 C240 31 225 42 213 54 C196 71 186 91 176 99 C198 88 222 84 236 72 C248 61 252 46 246 39Z',gradient(190,82,246,46,[[0,'#7d1635'],[.43,'#b02546'],[.74,'#a42040'],[1,'#65182c']]));
    fill('M176 94 C194 60 212 37 231 31 C240 28 246 31 248 36 C235 29 221 42 208 57 C193 76 185 87 176 94Z',gradient(205,41,218,59,[[0,'#ff8790'],[.47,'#ed5267'],[1,'#ad2746']]));
    stroke('M172 97 C191 58 207 37 226 29 C239 24 248 28 252 35','#ff9e9d',1.1);ctx.restore();
    ctx.save();ctx.translate(168,99);ctx.rotate(-.19+loose*.09);ctx.scale(1-loose*.28,1-loose*.12);ctx.translate(-168,-99);
    fill('M158 92 Q159 85 168 85 Q174 84 180 89 Q183 97 179 104 Q174 109 164 108 Q155 104 158 92Z',gradient(157,91,181,101,[[0,'#9a2541'],[.19,'#cd3450'],[.42,'#ff7480'],[.63,'#e64560'],[.85,'#bc2c49'],[1,'#871a37']]));
    stroke('M162 90 Q162 99 165 105','#ff9c9d99',1);ctx.restore();
    ctx.restore();ctx.restore();
  }
  window.drawGift=drawGift;
})();
