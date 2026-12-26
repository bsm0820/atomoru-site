/* 방문 통계 (Google 애널리틱스). ID가 비어 있으면 아무것도 하지 않는다.
   링크 이름표: atomoru.com/?from=insta 처럼 붙이면 '소스'에 그 이름으로 기록된다 */
(function(){
const ID='G-CKMJ6RJQ66', NAMES={insta:'instagram',ig:'instagram',kakaotalk:'kakao',card:'namecard'};
const Visit=window.Visit={tab(){}}; if(!/^G-[A-Z0-9]+$/.test(ID)||!/(^|\.)atomoru\.com$/.test(location.hostname)) return;
const ua=navigator.userAgent, u=new URL(location.href); let from=(u.searchParams.get('from')||'').toLowerCase().replace(/[^a-z0-9_-]/g,'').slice(0,30);
if(!from&&!u.searchParams.get('utm_source')) from=/KAKAOTALK/i.test(ua)?'kakao':/Instagram/i.test(ua)?'instagram':''; from=NAMES[from]||from;
let on=false; const wait=[]; window.dataLayer=window.dataLayer||[]; function gtag(){ dataLayer.push(arguments); }
const send=(n,p)=>on?gtag('event',n,p):wait.push([n,p]);
function start(){ if(on) return; on=true; const c={allow_google_signals:false,allow_ad_personalization_signals:false}; if(from){ c.campaign_source=from; c.campaign_medium='link'; }
  gtag('js',new Date()); gtag('config',ID,c); const s=document.createElement('script'); s.async=true; s.src='https://www.googletagmanager.com/gtag/js?id='+ID; document.head.appendChild(s); wait.splice(0).forEach(w=>gtag('event',...w));
  if(u.searchParams.has('from')){ const x=new URL(location.href); x.searchParams.delete('from'); history.replaceState(history.state,'',x.pathname+x.search+x.hash); } }
let was=null; Visit.tab=t=>{ if(t===was) return; was=t; send('menu_open',{menu:t}); };
document.addEventListener('click',e=>{ const a=e.target.closest&&e.target.closest('a[href]'); if(!a) return; const h=a.getAttribute('href');
  const m=/^tel:/.test(h)?'phone':/^mailto:/.test(h)?'email':/instagram\.com\/_atomoru\/?$/.test(h)?'instagram_dm':''; if(m) send('contact_click',{method:m}); },true);
/* 카톡 안에서는 바깥 브라우저로 넘어가므로 두 번 세지 않게, 3초 뒤에도 남아 있을 때만 센다 */
if(/KAKAOTALK/i.test(ua)) setTimeout(()=>{ if(!document.hidden) start(); },3000); else start();
})();
