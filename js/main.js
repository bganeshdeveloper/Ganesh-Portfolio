(function(){
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

  // Mobile menu
  const menu=$('#menu'), burger=$('#burger');
  burger.addEventListener('click',()=>{
    const open=menu.classList.toggle('open');
    burger.innerHTML=open?'<i class="fa-solid fa-xmark"></i>':'<i class="fa-solid fa-bars"></i>';
  });
  $$('#menu a').forEach(a=>a.addEventListener('click',()=>{menu.classList.remove('open');burger.innerHTML='<i class="fa-solid fa-bars"></i>'}));

  // Active link on scroll
  const links=$$('#menu a:not(.btn)');
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting){links.forEach(l=>l.classList.toggle('active',l.getAttribute('href')==='#'+e.target.id))}
  }),{rootMargin:'-45% 0px -50% 0px'});
  ['home','about','services','projects','testimonials','contact'].forEach(id=>{const el=document.getElementById(id);el&&io.observe(el)});

  // Theme toggle (remembered)
  const root=document.documentElement, tbtn=$('#theme');
  const setTheme=t=>{root.dataset.theme=t;tbtn.innerHTML=t==='dark'?'<i class="fa-solid fa-sun"></i>':'<i class="fa-solid fa-moon"></i>';try{localStorage.setItem('theme',t)}catch(e){}};
  let saved=null;try{saved=localStorage.getItem('theme')}catch(e){}
  if(saved)setTheme(saved);
  tbtn.addEventListener('click',()=>setTheme(root.dataset.theme==='dark'?'light':'dark'));

  // Testimonial slider
  const slider=$('#slider'), dots=$('#dots'), cards=$$('.t-card');
  const step=()=>cards[0].offsetWidth+20;
  cards.forEach((_,i)=>{const b=document.createElement('button');b.setAttribute('aria-label','Go to testimonial '+(i+1));b.onclick=()=>slider.scrollTo({left:i*step()});dots.appendChild(b)});
  const sync=()=>{const i=Math.round(slider.scrollLeft/step());[...dots.children].forEach((d,n)=>d.classList.toggle('on',n===i))};
  slider.addEventListener('scroll',sync);sync();
  $('#next').onclick=()=>slider.scrollBy({left:step()});
  $('#prev').onclick=()=>slider.scrollBy({left:-step()});
  setInterval(()=>{const end=slider.scrollLeft+slider.clientWidth>=slider.scrollWidth-4;end?slider.scrollTo({left:0}):slider.scrollBy({left:step()})},6000);

  // Contact form -> emails every field to you via FormSubmit (no backend needed)
  const form=$('#form'), msg=$('#formMsg'), sendBtn=form.querySelector('button[type=submit]');
  const TO_EMAIL='bganesh.developer@gmail.com';
  const show=(t,c)=>{msg.className='form-msg '+c;msg.textContent=t};
  const base=location.href.split(/[?#]/)[0];
  form.elements._next.value=base+'?sent=1#contact';
  if(new URLSearchParams(location.search).get('sent')==='1'){
    show('Message sent! I will get back to you soon.','ok');
    history.replaceState(null,'',base+'#contact');
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    let ok=true;
    ['name','email','message'].forEach(n=>{
      const f=form.elements[n];const bad=!f.value.trim()||(n==='email'&&!/^\S+@\S+\.\S+$/.test(f.value));
      f.classList.toggle('invalid',bad);if(bad)ok=false;
    });
    if(!ok){show('Please fill in your name, a valid email and a message.','err');return}
    if(form.elements._honey.value)return; // spam bot
    const label=sendBtn.innerHTML;sendBtn.disabled=true;sendBtn.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i> Sending...';
    const fd=new FormData(form);
    const payload={};fd.forEach((v,k)=>{if(!k.startsWith('_next'))payload[k]=v});
    payload._replyto=payload.email;payload.project_type=payload.project_type||'Not specified';
    try{
      const res=await fetch('https://formsubmit.co/ajax/'+TO_EMAIL,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload)});
      const data=await res.json().catch(()=>({}));
      const text=String(data.message||'');
      if(/activat/i.test(text)){show('Almost done: open the FormSubmit activation email in '+TO_EMAIL+' (check Spam) and click Activate. Then submit again.','err');}
      else if(res.ok&&String(data.success)==='true'){show('Message sent! I will get back to you soon.','ok');form.reset();}
      else{show(text||('Could not send right now. Please email me directly at '+TO_EMAIL),'err');}
      sendBtn.disabled=false;sendBtn.innerHTML=label;
    }catch(err){
      // Browser blocked the AJAX call (e.g. opened as a local file): submit the form normally instead
      form.submit();
    }
  });
})();
