(()=>{const V=32,BASE='./',REL='https://github.com/kenancemo1977/Prosvjetar/releases/latest/download/';let APK=REL+'Prosvjetar_0.3.apk';
const android=!!window.AndroidLocal;
async function check(manual){
 try{const r=await fetch(BASE+'version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;const j=await r.json(),v=+j.version;if(j.apk)APK=REL+encodeURIComponent(j.apk);
  if(v>V)show(v);else if(manual)msg('Imate najnoviju verziju (0.3).');
 }catch(e){if(manual)msg('Provjera nije uspjela. Provjerite internet vezu.')}
}
function box(text,buttons){
 document.getElementById('upd')?.remove();
 const d=document.createElement('dialog');d.id='upd';d.innerHTML='<p></p><div></div>';d.firstChild.textContent=text;
 buttons.forEach(([t,f])=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>{d.close();d.remove();f&&f()};d.lastChild.appendChild(b)});
 document.body.appendChild(d);d.showModal();
}
const msg=t=>box(t,[['U redu']]);
function show(){box('Nova verzija je dostupna. Želite li ažurirati?',[['Kasnije'],['Ažuriraj',async()=>{
 if(android){location.href=APK;return}
 for(const k of await caches.keys())if(k.startsWith('prosvjetar-main-'))await caches.delete(k);
 (await navigator.serviceWorker?.getRegistration())?.unregister();location.reload()}]])}
new MutationObserver(()=>{document.querySelectorAll('dialog:not(#upd) .heading h3').forEach(h=>{
 if(h.textContent.trim()!=='Postavke')return;const f=h.closest('form')||h.closest('dialog');if(f.querySelector('.updbtn'))return;
 const b=document.createElement('button');b.type='button';b.className='updbtn';b.textContent='Provjeri dostupnost ažuriranja';b.onclick=()=>check(true);f.appendChild(b)})}).observe(document.body,{childList:true,subtree:true});
if(!android&&'serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
setTimeout(()=>check(false),2500);
})();
