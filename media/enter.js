/* ATOMORU 홈 → 메뉴 전환 연출. Enter.play(tab, 패널, 화면바꾸기함수)
   film: 뷰파인더와 영화 화면비 / photo: 초점과 조리개 / space: 문을 지나 공간 속으로
   모든 장면은 시간 t(초) 하나로 그려진다: draw(t) */
(function(){
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), seg=(t,a,b)=>cl((t-a)/(b-a)), mix=(a,b,k)=>a+(b-a)*k;
const io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2, out=x=>1-Math.pow(1-x,3), inn=x=>x*x*x;
const ROOMS=['images/space-10.jpg','images/space-04.jpg','images/space-14.jpg']; let rooms=[];
function preload(){ if(!rooms.length) rooms=ROOMS.map(s=>{const i=new Image();i.decoding='async';i.src=s;return i;}); }
let busy=false;
function play(tab,panel,change){
  if(busy) return; busy=true; preload();
  const img=panel.querySelector('img.pbg'), r0=panel.querySelector('.pbg').getBoundingClientRect(), pos0=getComputedStyle(img).objectPosition.split(' ').map(v=>parseFloat(v)/100);
  const cv=document.createElement('canvas'), main=cv.getContext('2d'), W=innerWidth, H=innerHeight, D=Math.min(devicePixelRatio||1,2,Math.sqrt(3.4e6/(W*H))), S=Math.min(W,H), tall=H>W;
  cv.className='enter'; cv.setAttribute('aria-hidden','true'); cv.width=Math.round(W*D); cv.height=Math.round(H*D); document.body.appendChild(cv);
  let c=main, layer=2;   /* layer 0: 움직이는 그림만, 1: 뷰파인더 글씨만, 2: 전부 */
  const stop=e=>e.preventDefault(); cv.addEventListener('wheel',stop,{passive:false}); cv.addEventListener('touchmove',stop,{passive:false});
  /* 흐린 사진: 아주 작게 줄였다가 늘린다 (모든 브라우저에서 동작) */
  const soft=document.createElement('canvas'); { const k=tab==='photo'?26:0; if(k){ soft.width=k; soft.height=Math.max(1,Math.round(k*img.naturalHeight/img.naturalWidth)); const x=soft.getContext('2d'); x.imageSmoothingQuality='high'; x.drawImage(img,0,0,soft.width,soft.height); } }
  function cover(im,x,y,w,h,px=.5,py=.5,z=1){ const iw=im.naturalWidth||im.width, ih=im.naturalHeight||im.height; if(!iw) { c.fillStyle='#18191B'; c.fillRect(x,y,w,h); return; }
    const s=Math.max(w/iw,h/ih)*z, dw=iw*s, dh=ih*s; c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip(); c.drawImage(im,x+(w-dw)*px,y+(h-dh)*py,dw,dh); c.restore(); }
  function word(txt,x,y,size,k,gap=.16,col='#FFFFFF'){ c.save(); c.font='500 '+size+'px Orbitron, sans-serif'; c.textBaseline='middle'; c.textAlign='left'; const g=size*gap*mix(2.6,1,out(k)), ws=[...txt].map(l=>c.measureText(l).width), tot=ws.reduce((a,b)=>a+b,0)+g*(txt.length-1); let X=x-tot/2; const A=c.globalAlpha;
    [...txt].forEach((l,i)=>{ c.globalAlpha=A*seg(k,i*.12,i*.12+.45); c.fillStyle=col; c.fillText(l,X,y); X+=ws[i]+g; }); c.restore(); }
  function hud(txt,x,y,al='left',size=12){ c.font='500 '+size+'px Orbitron, sans-serif'; c.textAlign=al; c.textBaseline='middle'; c.fillText(txt,x,y); }
  function corners(x,y,w,h,l,lw=2){ c.lineWidth=lw; c.beginPath(); [[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]].forEach(([a,b,i,j])=>{ c.moveTo(a+l*i,b); c.lineTo(a,b); c.lineTo(a,b+l*j); }); c.stroke(); }
  /* 사진 속 초점(카메라와 얼굴)이 화면의 원하는 자리에 오도록 맞춘다 */
  const FO={film:[.53,.24,.5,.5],photo:[.71,.30,tall?.5:.56,tall?.36:.42]}[tab];
  function aim(z){ const iw=img.naturalWidth, ih=img.naturalHeight, s=Math.max(W/iw,H/ih)*z, dw=iw*s, dh=ih*s, ax=(f,g,L,d)=>d-L<1?.5:cl((g*L-f*d)/(L-d)); const px=ax(FO[0],FO[2],W,dw), py=ax(FO[1],FO[3],H,dh); return {px,py,x:(W-dw)*px+FO[0]*dw,y:(H-dh)*py+FO[1]*dh}; }
  function grow(k,z=1,im=img,al=1,sy=0){ const pos=FO?(a=>[mix(pos0[0],a.px,k),mix(pos0[1],a.py,k)])(aim(z)):pos0; const x=mix(r0.left,0,k), y=mix(r0.top,0,k), w=mix(r0.width,W,k), h=mix(r0.height,H,k); c.fillStyle='rgba(0,0,0,'+k+')'; c.fillRect(0,0,W,H); c.globalAlpha=al; cover(im,x,y+sy,w,h,pos[0],pos[1],z); if(im===img&&tab==='photo') P=pos; c.globalAlpha=1; return [x,y,w,h]; }
  let P=pos0;
  const T={film:2.35,photo:2.25,space:2.75}[tab], SW={film:1.72,photo:1.5,space:2.2}[tab];
  const LB=Math.max(0,(H-W/(tall?1.25:2.39))/2), barAt=t=>t>=1.72?H/2*(1-io(seg(t,1.78,2.35))):mix(LB*io(seg(t,.42,.95)),H/2+1,inn(seg(t,1.36,1.68)));
  const scene={
    film(t){
      const e=io(seg(t,0,.6)), close=inn(seg(t,1.36,1.68)), open=io(seg(t,1.78,2.35)), done=t>=SW, m=tall?26:44;
      const lb=Math.max(0,(H-W/(tall?1.25:2.39))/2);
      if(layer!==1){ if(!done){ const z=1+.10*out(seg(t,.2,1.7)), b=grow(e,z,img,1,Math.min(lb,Math.max(0,H*.5-aim(z).y))*io(seg(t,.42,.95))); c.fillStyle='rgba(0,0,0,'+mix(.5,.22,e)+')'; c.fillRect(...b); }
      const bar=barAt(t); c.fillStyle='#000'; c.fillRect(0,0,W,bar); c.fillRect(0,H-bar,W,bar); }
      const bar=barAt(t);
      if(!done&&layer!==0){ const a=seg(t,.45,.7)*(1-seg(t,1.34,1.46)); c.globalAlpha=a; c.strokeStyle=c.fillStyle='#FFFFFF'; corners(m,m,W-2*m,H-2*m,tall?22:34);
        const y1=m+26,y2=H-m-26, f=Math.floor(t*24), pad=n=>String(n).padStart(2,'0');
        if(Math.floor(t*2.6)%2===0||t<.8){ c.fillStyle='#FF3B30'; c.beginPath(); c.arc(m+26,y1,5.5,0,7); c.fill(); } c.fillStyle='#FFFFFF'; hud('REC',m+40,y1); hud('00:00:0'+Math.floor(f/24)+':'+pad(f%24),W-m-22,y1,'right');
        hud('4K  24P',m+20,y2); hud('F2.8   1/48   ISO 800',W-m-22,y2,'right');
        c.globalAlpha=a; word('FILM',W/2,H/2,cl(W*.115,50,150),seg(t,.55,1.15)); c.globalAlpha=1; }
      if(layer===1) return; const slit=seg(t,1.60,1.70)*(1-seg(t,1.80,1.95)); if(slit>0){ const g=c.createLinearGradient(0,0,W,0); g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(.5,'rgba(255,255,255,'+slit+')'); g.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=g; if(done){ c.fillRect(0,bar-1.5,W,1.5); c.fillRect(0,H-bar,W,1.5); } else c.fillRect(0,H/2-1,W,2); } },
    photo(t){
      const e=io(seg(t,0,.6)), done=t>=SW, R=Math.hypot(W,H)/2*1.12;
      if(!done){ const z=1.04+.05*out(seg(t,0,1.5)); if(layer!==1){ const b=grow(e,z), f=t<.3?seg(t,.02,.3):t<.62?mix(1,.12,io(seg(t,.3,.62))):t<.78?mix(.12,.42,io(seg(t,.62,.78))):mix(.42,0,out(seg(t,.78,.98)));
        if(f>0){ c.imageSmoothingQuality='high'; c.globalAlpha=f; cover(soft,...b,P[0],P[1],z); c.globalAlpha=1; }
        c.fillStyle='rgba(0,0,0,'+mix(.5,.2,e)+')'; c.fillRect(...b);
        { const g=c.createLinearGradient(0,0,0,H); g.addColorStop(0,'rgba(0,0,0,.5)'); g.addColorStop(.2,'rgba(0,0,0,0)'); g.addColorStop(.58,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,.72)'); c.globalAlpha=e; c.fillStyle=g; c.fillRect(0,0,W,H); c.globalAlpha=1; } }
        if(layer!==0){ const a=seg(t,.42,.6)*(1-seg(t,1.16,1.26)), lock=t>.98, s=S*mix(.42,.30,out(seg(t,.42,.98))); c.globalAlpha=a; c.strokeStyle=lock?'#7CFF9B':'#FFFFFF'; const q=aim(z); corners(q.x-s*.62,q.y-s/2,s*1.24,s,s*.16,lock?2.5:1.8);
        c.fillStyle='#FFFFFF'; const m=tall?26:44; hud('AF-C',m,m+10); hud('1/250   F2.8   ISO 100',W-m,m+10,'right'); c.globalAlpha=a; word('PHOTO',W/2,H-(tall?H*.2:H*.17),cl(W*.085,38,110),seg(t,.5,1.05)); c.globalAlpha=1; } }
      if(layer===1) return;
      const k=done?io(seg(t,1.58,2.25)):1-inn(seg(t,1.08,1.42)); if(done||t>1.08) iris(Math.max(0,k)*R,mix(1.15,0,k));
      const fl=seg(t,1.42,1.47)*(1-out(seg(t,1.5,1.9))); if(fl>0){ c.fillStyle='rgba(255,255,255,'+fl*.8+')'; c.beginPath(); c.arc(W/2,H/2,R*mix(.02,1.1,out(seg(t,1.42,1.62))),0,7); c.fill(); } },
    space(t){ if(layer===1) return;
      const e=io(seg(t,0,.55)), F=.36, door=io(seg(t,.42,.9)), q=seg(t,.72,2.2), z=3*mix(q*q*(3-2*q),q,.25)+.10*out(seg(t,2.1,2.75)), end=io(seg(t,2.2,2.75));
      if(t>=SW){ cv.style.opacity=1-end; }
      if(e<1){ const b=grow(e); c.fillStyle='rgba(0,0,0,'+mix(.5,.12,e)+')'; c.fillRect(...b); }
      const list=[img,...rooms], cx=W/2, cy=H/2+Math.sin(z*Math.PI*2)*H*.006;
      for(let i=0;i<4;i++){ const s=Math.pow(1/F,z-i), w=W*s, h=H*s, x=cx-w/2, y=cy-h/2; if(s*F>1.02&&i<3) continue; if(w<3) break;
        c.save(); if(i>0){ const hw=w*(i===1?door:1); c.beginPath(); c.rect(cx-hw/2,y,hw,h); c.clip(); }
        if(i>0||e>=1){ cover(list[i],x,y,w,h,i?.5:pos0[0],i?.5:pos0[1]); const near=cl((s-1)/(1/F-1)); c.fillStyle='rgba(0,0,0,'+(i?mix(.34,.04,cl(s)):.12+.2*near)+')'; c.fillRect(x,y,w,h); }
        c.restore();
        if(i>0&&(i>1||door>0)){ const hw=w*(i===1?door:1), g=Math.max(1,2.2*Math.sqrt(s*2)), sh=34*s+6; /* 문틀: 바깥 그림자와 밝은 선 */
          c.save(); c.beginPath(); c.rect(-9,-9,W+18,H+18); c.rect(cx-hw/2,y,hw,h); c.clip('evenodd'); c.shadowColor='rgba(0,0,0,.85)'; c.shadowBlur=sh*(c===main?D:tc.width/W); c.fillStyle='#000'; c.fillRect(cx-hw/2,y,hw,h); c.restore(); c.strokeStyle='rgba(255,255,255,'+.9*cl(1.6-s)+')'; c.lineWidth=g; c.strokeRect(cx-hw/2,y,hw,h); } }
      const ts=Math.pow(1/F,z-.35), ta=seg(t,.55,.75)*(1-seg(ts,1.5,3.2)); if(ta>0){ c.save(); c.translate(cx,cy); c.scale(ts,ts); c.globalAlpha=ta; word('SPACE',0,0,cl(W*.085,34,120)*.9,seg(t,.5,1.05)); c.restore(); } }
  };
  function iris(r,turn){ const n=9, R=Math.hypot(W,H)*2, P=[]; for(let i=0;i<n;i++){ const a=turn+i/n*Math.PI*2; P.push([W/2+Math.cos(a)*r,H/2+Math.sin(a)*r,a]); }
    for(let i=0;i<n;i++){ const p=P[i], q=P[(i+1)%n], o=P[(i+n-1)%n]; const d=(a,b,an)=>{ let x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y); if(l<.5){ x=Math.cos(an+Math.PI/2+Math.PI/n); y=Math.sin(an+Math.PI/2+Math.PI/n); l=1; } return [x/l,y/l]; };
      const u=d(o,p,o[2]), v=d(p,q,p[2]); /* 날개: 바람개비 모양으로 빈틈없이 맞물린다 */
      const A=[p[0]+u[0]*R,p[1]+u[1]*R], B=[q[0]+v[0]*R,q[1]+v[1]*R], M=[W/2+Math.cos((Math.atan2(u[1],u[0])+Math.PI/n))*R*1.6,H/2+Math.sin((Math.atan2(u[1],u[0])+Math.PI/n))*R*1.6];
      c.beginPath(); c.moveTo(p[0],p[1]); c.lineTo(q[0],q[1]); c.lineTo(B[0],B[1]); c.lineTo(M[0],M[1]); c.lineTo(A[0],A[1]); c.closePath();
      const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2, L=S*.75, nx=v[1],ny=-v[0], sh=.5+.5*Math.sin(p[2]*2+.6), g=c.createLinearGradient(mx,my,mx+nx*L,my+ny*L), h=(a)=>{const k=Math.round(a);return 'rgb('+k+','+k+','+(k+2)+')';}; g.addColorStop(0,h(46+34*sh)); g.addColorStop(.35,h(22+14*sh)); g.addColorStop(1,h(9+5*sh)); c.fillStyle=g; c.fill();
      c.strokeStyle=h(9+5*sh); c.lineWidth=1.2; c.stroke(); c.strokeStyle='rgba(235,236,240,'+(.35+.5*sh)+')'; c.lineWidth=1.4; c.beginPath(); c.moveTo(p[0],p[1]); c.lineTo(B[0],B[1]); c.stroke(); } }
  const api={draw,end,T,hold(){ cancelAnimationFrame(raf); clearTimeout(safe); },n:1};
  let changed=false, t=0, last=0, raf=0, over=false, slow=0;
  function sw(){ if(!changed){ changed=true; change(); } }
  /* 모션블러: 셔터가 열려 있는 동안의 장면을 여러 번 그려 평균 낸다 (실제 카메라와 같은 원리) */
  const SH=.038, mk=()=>{ const v=document.createElement('canvas'); return [v,v.getContext('2d')]; }, [tc,tx]=mk(), [ac,ax]=mk(); let most=tall?10:14;
  const spots={ film:t=>{ const e=io(seg(t,0,.6)); return [(r0.left+W-r0.right)*e,(r0.top+H-r0.bottom)*e,barAt(t)]; },
    photo:t=>{ const e=io(seg(t,0,.6)), R=Math.hypot(W,H)/2*1.12, k=t>=SW?io(seg(t,1.58,2.25)):1-inn(seg(t,1.08,1.42)); return [(r0.left+W-r0.right)*e,(r0.top+H-r0.bottom)*e,k*R*1.1]; },
    space:t=>{ const e=io(seg(t,0,.55)), q=seg(t,.72,2.2), z=3*mix(q*q*(3-2*q),q,.25); return [(r0.left+W-r0.right)*e,(r0.top+H-r0.bottom)*e,io(seg(t,.42,.9))*W*.18,z*Math.log(1/.36)*Math.max(W,H)*.5]; } }[tab];
  function travel(x,sh){ const a=spots(x), b=spots(Math.max(0,x-sh)); return Math.max(...a.map((v,i)=>Math.abs(v-b[i]))); }
  function draw(x){ if(x>=SW) sw();
    const d=travel(x,SH), cap=most*(tall?6:8), sh=SH*Math.min(1,cap/Math.max(d,1)), n=Math.max(1,Math.min(most,Math.ceil(Math.min(d,cap)/4)));
    main.setTransform(1,0,0,1,0,0); main.globalAlpha=1; main.clearRect(0,0,cv.width,cv.height);
    if(n<3){ c=main; layer=2; c.setTransform(cv.width/W,0,0,cv.height/H,0,0); scene[tab](x); return api.n=1; }
    const q=D*(d>26?.55:.8), w=Math.round(W*q), h=Math.round(H*q); if(tc.width!==w||tc.height!==h){ tc.width=ac.width=w; tc.height=ac.height=h; }
    ax.setTransform(1,0,0,1,0,0); ax.globalCompositeOperation='source-over'; ax.globalAlpha=1; ax.clearRect(0,0,w,h);
    c=tx; layer=0; for(let j=n-1;j>=0;j--){ tx.setTransform(1,0,0,1,0,0); tx.globalAlpha=1; tx.clearRect(0,0,w,h); tx.setTransform(w/W,0,0,h/H,0,0); scene[tab](Math.max(0,x-sh*j/n));
      const a=1/(n-j); ax.globalAlpha=a; if(a<1){ ax.globalCompositeOperation='destination-out'; ax.fillStyle='#000'; ax.fillRect(0,0,w,h); } ax.globalCompositeOperation='lighter'; ax.drawImage(tc,0,0); }   /* 이동 평균: 색 띠가 생기지 않는다 */
    main.imageSmoothingQuality='high'; main.drawImage(ac,0,0,cv.width,cv.height);
    if(x>.62&&x<SW){ main.globalCompositeOperation='destination-over'; main.fillStyle='#000'; main.fillRect(0,0,cv.width,cv.height); main.globalCompositeOperation='source-over'; }
    c=main; layer=1; c.setTransform(D,0,0,D,0,0); c.globalAlpha=1; scene[tab](x); layer=2; api.n=n; }
  function end(){ if(over) return; over=true; cancelAnimationFrame(raf); clearTimeout(safe); sw(); cv.remove(); busy=false; }
  function loop(now){ if(over) return; const dt=last?now-last:16; if(dt>24&&++slow>2&&most>4){ most=Math.max(4,Math.round(most*.7)); slow=0; } t+=Math.min(50,last?now-last:16)/1000; last=now; if(t>=T) return end(); draw(t); raf=requestAnimationFrame(loop); }
  const safe=setTimeout(end,T*1000+2500); cv.addEventListener('click',end);   /* 누르면 건너뛴다 */
  try{ draw(0); raf=requestAnimationFrame(loop); }catch(e){ console.warn(e); end(); }
  return Enter.now=api;
}
window.Enter={play,preload,get busy(){return busy;}};
})();
