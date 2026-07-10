import { useEffect, useState } from 'react'
import emailjs from '@emailjs/browser'

function App() {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
  emailjs.init('Ju2C8I3AF21InvYM8');
  // SCROLL PROGRESS
  const prog=document.getElementById('progress');
  window.addEventListener('scroll',()=>{
    const pct=window.scrollY/(document.body.scrollHeight-window.innerHeight)*100;
    prog.style.width=pct+'%';
  });

  // CANVAS HERO — particle network
  const canvas=document.getElementById('hero-canvas');
  const ctx=canvas.getContext('2d');
  let W,H,particles=[];
  function resize(){W=canvas.width=window.innerWidth;H=canvas.height=window.innerHeight}
  resize();window.addEventListener('resize',resize);
  class P{
    constructor(){this.reset()}
    reset(){this.x=Math.random()*W;this.y=Math.random()*H;this.vx=(Math.random()-0.5)*0.4;this.vy=(Math.random()-0.5)*0.4;this.r=Math.random()*1.5+0.5;this.alpha=Math.random()*0.5+0.1}
    update(){this.x+=this.vx;this.y+=this.vy;if(this.x<0||this.x>W)this.vx*=-1;if(this.y<0||this.y>H)this.vy*=-1}
    draw(){ctx.beginPath();ctx.arc(this.x,this.y,this.r,0,Math.PI*2);ctx.fillStyle=`rgba(99,102,241,${this.alpha})`;ctx.fill()}
  }
  for(let i=0;i<80;i++)particles.push(new P());
  function drawNet(){
    ctx.clearRect(0,0,W,H);
    for(let i=0;i<particles.length;i++){
      for(let j=i+1;j<particles.length;j++){
        const dx=particles[i].x-particles[j].x,dy=particles[i].y-particles[j].y,d=Math.sqrt(dx*dx+dy*dy);
        if(d<140){
          ctx.beginPath();ctx.moveTo(particles[i].x,particles[i].y);ctx.lineTo(particles[j].x,particles[j].y);
          ctx.strokeStyle=`rgba(99,102,241,${0.12*(1-d/140)})`;ctx.lineWidth=0.5;ctx.stroke();
        }
      }
      particles[i].update();particles[i].draw();
    }
    requestAnimationFrame(drawNet);
  }drawNet();

  // MOUSE SPOTLIGHT on hero
  document.getElementById('hero').addEventListener('mousemove',e=>{
    const hero=e.currentTarget;
    const rect=hero.getBoundingClientRect();
    const x=e.clientX-rect.left,y=e.clientY-rect.top;
    hero.style.background=`radial-gradient(600px circle at ${x}px ${y}px, rgba(99,102,241,0.06), transparent 60%), var(--bg)`;
  });
  document.getElementById('hero').addEventListener('mouseleave',()=>{document.getElementById('hero').style.background=''});

  // INTERSECTION OBSERVER — fade up + skill bars
  const io=new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        e.target.classList.add('visible');
        e.target.querySelectorAll('.skill-fill').forEach(bar=>{
          const tw=bar.style.getPropertyValue('--target-width')||'0%';
          setTimeout(()=>{bar.style.width=tw},200);
        });
      }
    });
  },{threshold:0.1});
  document.querySelectorAll('.fade-up').forEach(el=>io.observe(el));

  // COUNTER ANIMATION
  const cio=new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        e.target.querySelectorAll('[data-target]').forEach(el=>{
          const target=parseInt(el.dataset.target);
          const span=el.querySelector('span');
          let start=0;const dur=1500;const startTime=Date.now();
          function tick(){
            const elapsed=Date.now()-startTime;const progress=Math.min(elapsed/dur,1);
            const ease=1-Math.pow(1-progress,3);
            const val=Math.floor(ease*target);
            if(span)span.textContent=val;
            else el.textContent=val;
            if(progress<1)requestAnimationFrame(tick);
          }tick();
        });
        cio.unobserve(e.target);
      }
    });
  },{threshold:0.3});
  const aboutSection=document.getElementById('about');
  if(aboutSection)cio.observe(aboutSection);



  // TYPING ANIMATION in hero subtitle (role cycling)
  const roles=['Backend Engineer','Java Developer','Microservices Architect','System Designer','API Specialist'];
  let ri=0,ci=0,deleting=false;
  function typeRole(){
    const el=document.querySelector('.hero-title .role');
    if(!el)return;
    const current=roles[ri];
    if(!deleting){
      el.textContent=current.slice(0,ci+1);ci++;
      if(ci>=current.length){deleting=true;setTimeout(typeRole,2000);return;}
    } else {
      el.textContent=current.slice(0,ci-1);ci--;
      if(ci<=0){deleting=false;ri=(ri+1)%roles.length;setTimeout(typeRole,400);return;}
    }
    setTimeout(typeRole,deleting?60:100);
  }
  setTimeout(typeRole,2000);

  // NAVBAR scroll effect
  window.addEventListener('scroll',()=>{
    const nav=document.getElementById('navbar');
    if(window.scrollY>60){nav.style.background='rgba(5,5,8,0.9)';}
    else{nav.style.background='rgba(5,5,8,0.6)';}
  });

  // TILT on stack cards
  document.querySelectorAll('.stack-card').forEach(card=>{
    card.addEventListener('mousemove',e=>{
      const r=card.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width-0.5;
      const y=(e.clientY-r.top)/r.height-0.5;
      card.style.transform=`translateY(-4px) rotateX(${-y*8}deg) rotateY(${x*8}deg)`;
      card.style.transformStyle='preserve-3d';
    });
    card.addEventListener('mouseleave',()=>{card.style.transform='';});
  });

  // SMOOTH SCROLL
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click',e=>{
      const target=document.querySelector(a.getAttribute('href'));
      if(target){e.preventDefault();target.scrollIntoView({behavior:'smooth',block:'start'});}
    });
  });

  // ACTIVE NAV SECTION INDICATOR
  const navLinkEls=document.querySelectorAll('.nav-links a[data-section]');
  const sectionEls=[...navLinkEls].map(a=>document.getElementById(a.dataset.section)).filter(Boolean);
  const navObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        navLinkEls.forEach(a=>a.classList.toggle('active',a.dataset.section===entry.target.id));
      }
    });
  },{rootMargin:'-40% 0px -50% 0px',threshold:0});
  sectionEls.forEach(s=>navObserver.observe(s));

  // TOAST
  function showToast(msg,type='success'){
    const toast=document.getElementById('toast');
    const msgEl=document.getElementById('toast-msg');
    if(!toast||!msgEl)return;
    msgEl.textContent=msg;
    toast.className='show '+type;
    clearTimeout(window.__toastTimer);
    window.__toastTimer=setTimeout(()=>{toast.classList.remove('show');},3000);
  }

  // COPY TO CLIPBOARD
  function copyToClipboard(btn){
    const text=btn.dataset.copy;
    navigator.clipboard.writeText(text).then(()=>{
      btn.classList.add('copied');
      showToast('Copied "'+text+'" to clipboard');
      setTimeout(()=>btn.classList.remove('copied'),1500);
    }).catch(()=>{showToast('Could not copy — please copy manually','error');});
  }

  // BACK TO TOP
  const backToTop=document.getElementById('back-to-top');
  if(backToTop){
    window.addEventListener('scroll',()=>{
      backToTop.classList.toggle('show',window.scrollY>600);
    });
    backToTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
  }

  // MAGNETIC BUTTONS
  document.querySelectorAll('.btn-primary,.btn-ghost,.nav-cta').forEach(btn=>{
    btn.addEventListener('mousemove',e=>{
      const r=btn.getBoundingClientRect();
      const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
      btn.style.transform=`translate(${x*0.12}px, ${y*0.25}px)`;
    });
    btn.addEventListener('mouseleave',()=>{btn.style.transform='';});
  });

  // CONTACT FORM — EmailJS wiring
  const contactForm=document.getElementById('contact-form');
  if(contactForm){
    contactForm.addEventListener('submit',function(e){
      e.preventDefault();
      const name=document.getElementById('cf-name');
      const email=document.getElementById('cf-email');
      const subject=document.getElementById('cf-subject');
      const message=document.getElementById('cf-message');
      const emailRe=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      let valid=true;
      [name,subject,message].forEach(f=>{
        if(!f.value.trim()){f.style.borderColor='var(--pink)';valid=false;}else{f.style.borderColor='';}
      });
      if(!emailRe.test(email.value.trim())){email.style.borderColor='var(--pink)';valid=false;}else{email.style.borderColor='';}
      if(!valid){showToast('Please fill out all fields correctly','error');return;}

      const submitBtn=document.getElementById('cf-submit');
      const submitText=document.getElementById('cf-submit-text');
      submitBtn.disabled=true;
      const originalText=submitText.textContent;
      submitText.textContent='Sending...';

      if(typeof emailjs!=='undefined'){
        emailjs.sendForm('service_eoy59q7','template_9zwvzck',contactForm)
          .then(()=>{
            showToast('Message sent — thanks for reaching out!');
            contactForm.reset();
          })
          .catch(()=>{
            showToast('Something went wrong. Please email me directly.','error');
          })
          .finally(()=>{
            submitBtn.disabled=false;submitText.textContent=originalText;
          });
      }else{
        // EmailJS SDK failed to load (e.g. offline / blocked) — fallback so the form still feels responsive
        setTimeout(()=>{
          submitBtn.disabled=false;submitText.textContent=originalText;
          showToast('Email service unavailable — please use the email link below.','error');
        },600);
      }
    });
  }

  // COPY BUTTON delegation (attach click handlers to all .copy-btn elements)
  document.querySelectorAll('.copy-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>copyToClipboard(btn));
  });

  }, [])

  return (
    <>


<div id="progress"></div>


<nav id="navbar">
  <div className="nav-logo">MH<span>.</span></div>
  <ul className="nav-links">
    <li><a href="#about" data-section="about"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/></svg>About</a></li>
    <li><a href="#experience" data-section="experience"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>Experience</a></li>
    <li><a href="#stack" data-section="stack"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.77z"/></svg>Tech Stack</a></li>
    <li><a href="#projects" data-section="projects"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 00-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 012-3.95A12.88 12.88 0 0122 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 01-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>Projects</a></li>
    <li><a href="#education" data-section="education"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="6"/><path d="M9 14l-2 7 5-3 5 3-2-7"/></svg>Education</a></li>
    <li><a href="#contact" data-section="contact"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4a2 2 0 01-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>Contact</a></li>
  </ul>
  <div className="nav-right">
    <a href="https://drive.google.com/file/d/1_2aN96YdH5mxBo3o0K5Q_IicyMGKmwYi/view?usp=drivesdk" target="_blank" rel="noopener" className="nav-cta">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
      <span>Download Resume</span>
    </a>
    <button id="nav-hamburger" className="nav-hamburger" aria-label="Toggle menu" onClick={() => setMenuOpen(o => !o)}>
      <span></span><span></span><span></span>
    </button>
  </div>
</nav>

<div className={`mobile-menu${menuOpen ? ' open' : ''}`}>
  <a href="#about" onClick={() => setMenuOpen(false)}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/></svg>About</a>
  <a href="#experience" onClick={() => setMenuOpen(false)}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>Experience</a>
  <a href="#stack" onClick={() => setMenuOpen(false)}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.77z"/></svg>Tech Stack</a>
  <a href="#projects" onClick={() => setMenuOpen(false)}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 00-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 012-3.95A12.88 12.88 0 0122 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 01-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>Projects</a>
  <a href="#education" onClick={() => setMenuOpen(false)}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="6"/><path d="M9 14l-2 7 5-3 5 3-2-7"/></svg>Education</a>
  <a href="#contact" onClick={() => setMenuOpen(false)}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4a2 2 0 01-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>Contact</a>
  <a href="https://drive.google.com/file/d/1_2aN96YdH5mxBo3o0K5Q_IicyMGKmwYi/view?usp=drivesdk" target="_blank" rel="noopener" className="mobile-menu-resume" onClick={() => setMenuOpen(false)}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
    Download Resume
  </a>
</div>


<div className="social-dock">
  <a href="https://github.com/haleem-07" target="_blank" rel="noopener">
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
    <span className="dock-tip">GitHub</span>
  </a>
  <a href="https://www.linkedin.com/in/mohd-haleem-2a108627a/" target="_blank" rel="noopener">
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
    <span className="dock-tip">LinkedIn</span>
  </a>
  <a href="mailto:mdhaleem206@gmail.com">
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4a2 2 0 01-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
    <span className="dock-tip">Email</span>
  </a>
  <a href="https://drive.google.com/file/d/1_2aN96YdH5mxBo3o0K5Q_IicyMGKmwYi/view?usp=drivesdk" target="_blank" rel="noopener">
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
    <span className="dock-tip">Resume</span>
  </a>
</div>

<div id="toast"><span className="toast-dot"></span><span id="toast-msg"></span></div>
<button id="back-to-top" aria-label="Back to top">
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
</button>


<section id="hero">
  <div className="grid-bg"></div>
  <div className="glow glow-purple" style={{top:'-100px',right:'-100px'}}></div>
  <div className="glow glow-cyan" style={{bottom:'0',left:'-100px'}}></div>
  <canvas id="hero-canvas"></canvas>
  <div className="hero-content fade-up">
    <div className="hero-badge">Available for opportunities — PAN India</div>
    <h1 className="hero-title">
      <span className="name">Mohammad Haleem</span>
      <span className="role">Backend Engineer</span>
    </h1>
    <p className="hero-desc">
      MCA Graduate building distributed systems, microservices, and scalable APIs. Passionate about event-driven architecture, cloud-native design, and clean backend engineering.
    </p>
    <div className="hero-tech">
      <span className="tech-tag">Java 21</span>
      <span className="tech-tag">Spring Boot</span>
      <span className="tech-tag">Microservices</span>
      <span className="tech-tag">Apache Kafka</span>
      <span className="tech-tag">Redis</span>
      <span className="tech-tag">Docker</span>
      <span className="tech-tag">Kubernetes</span>
      <span className="tech-tag">MySQL</span>
      <span className="tech-tag">REST APIs</span>
      <span className="tech-tag">System Design</span>
    </div>
    <div className="hero-ctas">
      <a href="#projects" className="btn-primary">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>
        View Projects
      </a>
      <a href="https://drive.google.com/file/d/1_2aN96YdH5mxBo3o0K5Q_IicyMGKmwYi/view?usp=drivesdk" target="_blank" rel="noopener" className="btn-ghost">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
        Download Resume
      </a>
      <a href="https://github.com/haleem-07" target="_blank" rel="noopener" className="btn-ghost">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
        GitHub
      </a>
      <a href="https://www.linkedin.com/in/mohd-haleem-2a108627a/" target="_blank" rel="noopener" className="btn-ghost">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
        LinkedIn
      </a>
      <a href="mailto:mdhaleem206@gmail.com" className="btn-ghost">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4a2 2 0 01-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
        Email Me
      </a>
    </div>
  </div>
  <div className="hero-scroll">
    <div className="scroll-line"></div>
    <span>scroll</span>
  </div>
</section>


<div className="marquee-wrap">
  <div className="marquee-track" id="marquee">
    <span className="marquee-item"><span className="marquee-dot"></span>Java 21</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Spring Boot 3</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Apache Kafka</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Redis Cache</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Docker</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Kubernetes</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Spring Security</span>
    <span className="marquee-item"><span className="marquee-dot"></span>OAuth2 / JWT</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Keycloak</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Prometheus</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Grafana</span>
    <span className="marquee-item"><span className="marquee-dot"></span>MySQL</span>
    <span className="marquee-item"><span className="marquee-dot"></span>MongoDB</span>
    <span className="marquee-item"><span className="marquee-dot"></span>REST APIs</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Microservices</span>
    <span className="marquee-item"><span className="marquee-dot"></span>InfluxDB</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Resilience4j</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Node.js</span>
    
    <span className="marquee-item"><span className="marquee-dot"></span>Java 21</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Spring Boot 3</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Apache Kafka</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Redis Cache</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Docker</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Kubernetes</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Spring Security</span>
    <span className="marquee-item"><span className="marquee-dot"></span>OAuth2 / JWT</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Keycloak</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Prometheus</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Grafana</span>
    <span className="marquee-item"><span className="marquee-dot"></span>MySQL</span>
    <span className="marquee-item"><span className="marquee-dot"></span>MongoDB</span>
    <span className="marquee-item"><span className="marquee-dot"></span>REST APIs</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Microservices</span>
    <span className="marquee-item"><span className="marquee-dot"></span>InfluxDB</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Resilience4j</span>
    <span className="marquee-item"><span className="marquee-dot"></span>Node.js</span>
  </div>
</div>


<section id="about">
  <div className="grid-bg"></div>
  <div className="glow glow-purple" style={{top:'50%',left:'60%',transform:'translate(-50%,-50%)'}}></div>
  <div className="section-label">About Me</div>
  <h2 className="section-title fade-up">Engineering reliable systems<br/>at scale</h2>
  <div className="about-grid">
    <div className="fade-up">
      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-initials">MH</div>
          <div className="profile-name-block">
            <div className="profile-name">Mohammad Haleem</div>
            <div className="profile-title">Java Backend Engineer</div>
          </div>
        </div>
        <div className="profile-status">Open to work · PAN India</div>
        <div className="profile-details">
          <div className="profile-detail-row">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81a19.79 19.79 0 01-3.07-8.66A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/></svg>
            JSS Academy of Technical Education, Noida
          </div>
          <div className="profile-detail-row">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>
            MCA Final Year — Batch 2026
          </div>
          <div className="profile-detail-row">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
            PAN India · Relocation Ready
          </div>
        </div>
      </div>
      <div className="counters" style={{marginTop:'20px'}}>
        <div className="counter-card">
          <div className="counter-val" data-target="7"><span>0</span></div>
          <div className="counter-label">Microservices</div>
        </div>
        <div className="counter-card">
          <div className="counter-val" data-target="140"><span>0</span><span className="counter-suffix">K+</span></div>
          <div className="counter-label">Kafka msgs</div>
        </div>
        <div className="counter-card">
          <div className="counter-val" data-target="20"><span>0</span><span className="counter-suffix">+</span></div>
          <div className="counter-label">REST APIs</div>
        </div>
      </div>
    </div>
    <div className="about-text fade-up">
      <p>I'm a <strong>Final-Year MCA student at JSS Academy of Technical Education, Noida</strong>, specialising in backend engineering with Java and the Spring ecosystem. I design and build distributed systems, RESTful APIs, and event-driven microservices architectures that are production-grade from day one.</p>
      <p>My flagship project is a <strong>7-service Spring Boot microservices platform</strong> — Home Energy Tracker — featuring Apache Kafka event streaming (140K+ messages), InfluxDB time-series storage, Keycloak IAM with OIDC, Resilience4j circuit breakers, and a full Prometheus + Grafana observability stack, all orchestrated via Docker Compose.</p>
      <p>I'm equally comfortable with <strong>Node.js, Express, and MongoDB</strong> for full-stack contexts, and have hands-on experience securing APIs using Spring Security, JWT, and OAuth2 with RBAC. I focus on writing clean, maintainable code and thinking carefully about <strong>system design</strong> — caching strategies, idempotency, rate limiting, and failure tolerance.</p>
      <p>Seeking <strong>entry-level SDE / Java Backend Developer roles</strong> across India. Open to relocation anywhere — PAN India.</p>
      <div className="about-tags">
        <span className="about-tag">HackerRank Java Certified</span>
        <span className="about-tag">Software Engineering Certified</span>
        <span className="about-tag">JPMorgan Chase Forage Simulation</span>
        <span className="about-tag">MCA 2026</span>
        <span className="about-tag">PAN India</span>
        <span className="about-tag">Open to Relocation</span>
      </div>
    </div>
  </div>
</section>


<section id="experience">
  <div className="grid-bg"></div>
  <div className="section-label">Career So Far</div>
  <h2 className="section-title fade-up">Experience</h2>
  <p className="section-sub fade-up">Real-world engineering practice through a structured job simulation.</p>
  <div className="project-card fade-up" style={{marginTop:'50px'}}>
    <div className="project-header">
      <div className="project-icon spring">🏦</div>
      <div className="project-meta">
        <div className="project-num">JPMorgan Chase &amp; Co. — Forage · July 2026</div>
        <div className="project-title">Software Engineering Job Simulation</div>
        <div className="project-desc">Remote · Completed a self-guided simulation modeled on real JPMorgan backend engineering tasks: Kafka integration, REST APIs, and persistence with Spring Boot.</div>
      </div>
      <div className="project-status">Completed</div>
    </div>
    <div className="project-body">
      <div>
        <ul className="features-list">
          <li><span className="feature-dot"></span>Integrated Apache Kafka into a Spring Boot microservice to consume and deserialize high-volume transaction messages, and persisted validated transactions with Spring Data JPA and H2.</li>
          <li><span className="feature-dot"></span>Connected the service to an external REST Incentive API via RestTemplate and exposed a REST endpoint for querying user balances through a Spring controller.</li>
          <li><span className="feature-dot"></span>Verified system behavior using Maven test suites and debugger-driven inspection across message ingestion, database operations, and external API calls.</li>
        </ul>
        <div className="project-tech-stack">
          <span className="project-tag">Apache Kafka</span>
          <span className="project-tag">Spring Boot</span>
          <span className="project-tag">Spring Data JPA</span>
          <span className="project-tag">H2</span>
          <span className="project-tag">RestTemplate</span>
          <span className="project-tag">Maven</span>
        </div>
      </div>
      <div className="project-metrics">
        <div className="metric-item">
          <div className="metric-label">issued by</div>
          <div className="metric-value" style={{fontSize:'16px'}}>Forage<span>platform</span></div>
        </div>
        <div className="metric-item">
          <div className="metric-label">completed</div>
          <div className="metric-value" style={{fontSize:'16px'}}>July<span>2026</span></div>
        </div>
      </div>
    </div>
    <div className="project-footer">
      <span className="btn-primary" style={{fontSize:'13px',padding:'9px 18px',cursor:'default'}}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="6"/><path d="M9 14l-2 7 5-3 5 3-2-7"/></svg>
        Verification Code: 6a4f876095b5502cbe22dd34
      </span>
    </div>
  </div>
</section>


<section id="stack">
  <div className="grid-bg"></div>
  <div className="section-label">Technology</div>
  <h2 className="section-title fade-up">My tech stack</h2>
  <p className="section-sub fade-up">Production-tested technologies I use to build scalable, resilient backend systems.</p>
  <div className="stack-grid fade-up">
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#f89820"><path d="M8.851 18.56s-.917.534.653.714c1.902.218 2.874.187 4.969-.211 0 0 .552.346 1.321.646-4.7 2.013-10.633-.117-6.943-1.149M8.276 15.933s-1.028.761.542.924c2.032.209 3.636.227 6.413-.308 0 0 .384.389.987.602-5.679 1.661-12.007.13-7.942-1.218M13.116 11.475c1.158 1.333-.304 2.533-.304 2.533s2.939-1.518 1.589-3.418c-1.261-1.772-2.228-2.652 3.007-5.688 0 0-8.216 2.051-4.292 6.573M19.33 20.504s.679.559-.747.991c-2.712.822-11.288 1.069-13.669.033-.856-.373.75-.89 1.254-.998.526-.114.828-.093.828-.093-.952-.671-6.156 1.317-2.643 1.887 9.58 1.553 17.462-.7 14.977-1.82M9.292 13.21s-4.362 1.036-1.544 1.412c1.189.159 3.561.123 5.77-.062 1.806-.152 3.618-.477 3.618-.477s-.637.272-1.098.587c-4.429 1.166-12.986.623-10.522-.568 2.082-1.006 3.776-.892 3.776-.892M17.116 17.584c4.503-2.34 2.421-4.589.968-4.285-.355.074-.515.138-.515.138s.132-.207.385-.297c2.875-1.011 5.086 2.981-.928 4.562 0 0 .07-.062.09-.118M14.401 23.037c4.322.276 10.958-.153 11.115-2.198 0 0-.302.775-3.572 1.391-3.686.694-8.233.613-10.926.168 0 0 .551.455 3.383.639M18.056 21.089c1.945-.343 3.108-1.059 2.905-1.68 0-.001-.081.209-.937.373-1.923.373-6.688.611-10.821.049-.539-.073.183.343.183.343 4.36 1.077 11.949.646 11.949.646M11.914 0S9.828 2.086 13.856 5.29c3.03 2.43 1.982 3.85 1.982 3.85s2.315-1.63.943-3.874C15.312 3.32 11.914 0 11.914 0" transform="translate(1.5 0)"/></svg></span><div className="stack-name">Java 21</div><div className="stack-category">Language</div><span className="stack-badge">Core</span></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#6db33f"><path d="M20.205 16.392c-2.469 3.289-7.741 2.179-11.122 2.338 0 0-.599.034-1.201.133 0 0 .228-.097.519-.198 2.374-.821 3.496-.986 4.939-1.727 2.71-1.388 5.408-4.413 5.957-7.555-1.032 3.022-4.17 5.623-7.027 6.679-1.955.722-5.484 1.424-5.484 1.424l-.143-.076c-2.405-1.17-2.479-6.404 1.894-8.086 1.935-.744 3.79-.334 5.887-.836 2.241-.535 4.835-2.226 5.888-4.428 1.172 3.514 2.596 9.017-.107 12.332z"/></svg></span><div className="stack-name">Spring Boot</div><div className="stack-category">Framework</div><span className="stack-badge">Core</span></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#2496ed"><path d="M13.983 11.078h2.119a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186h-2.119a.185.185 0 00-.185.185v1.888c0 .102.083.185.185.185m-2.954-5.43h2.118a.186.186 0 00.186-.186V3.574a.186.186 0 00-.186-.185h-2.118a.185.185 0 00-.185.185v1.888c0 .103.082.186.185.186m0 2.716h2.118a.187.187 0 00.186-.186V6.29a.186.186 0 00-.186-.185h-2.118a.185.185 0 00-.185.185v1.887c0 .102.082.185.185.186m-2.93 0h2.12a.186.186 0 00.184-.186V6.29a.185.185 0 00-.185-.185H8.1a.185.185 0 00-.185.185v1.887c0 .102.083.185.185.186m-2.964 0h2.119a.186.186 0 00.185-.186V6.29a.185.185 0 00-.185-.185H5.136a.186.186 0 00-.186.185v1.887c0 .102.084.185.186.186m5.893 2.715h2.118a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186h-2.118a.185.185 0 00-.185.185v1.888c0 .102.082.185.185.185m-2.93 0h2.12a.185.185 0 00.184-.185V9.006a.185.185 0 00-.184-.186h-2.12a.185.185 0 00-.184.185v1.888c0 .102.083.185.185.185m-2.964 0h2.119a.185.185 0 00.185-.185V9.006a.185.185 0 00-.184-.186h-2.12a.186.186 0 00-.186.186v1.887c0 .102.084.185.186.185m-2.92 0h2.12a.185.185 0 00.184-.185V9.006a.185.185 0 00-.184-.186h-2.12a.186.186 0 00-.185.186v1.887c0 .102.083.185.185.185M23.763 9.89c-.065-.051-.672-.51-1.954-.51-.338.001-.676.03-1.01.087-.248-1.7-1.653-2.53-1.716-2.569l-.344-.199-.226.327c-.284.438-.49.922-.612 1.43-.23.97-.09 1.882.403 2.661-.595.332-1.55.413-1.744.42H.751a.751.751 0 00-.75.748c-.02 1.253.2 2.516.66 3.694.526 1.334 1.31 2.318 2.325 2.912 1.14.667 3 1.05 5.098 1.05.98.003 1.957-.09 2.917-.281a12.61 12.61 0 003.933-1.502c.966-.598 1.831-1.343 2.567-2.209 1.258-1.475 2.008-3.117 2.556-4.573h.226c1.395 0 2.253-.552 2.726-1.014.324-.288.577-.646.744-1.046l.098-.28-.238-.184"/></svg></span><div className="stack-name">Docker</div><div className="stack-category">Container</div></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#326ce5"><path d="M10.204 14.35l.007.001h-.007v-.001zM12 24l-4.5-1.5v-3.75L12 20.25l4.5-1.5v3.75L12 24zm0-24C5.373 0 0 5.373 0 12c0 5.045 3.14 9.362 7.573 11.106L12 21.75l4.427 1.356C20.86 21.362 24 17.045 24 12c0-6.627-5.373-12-12-12zm5.14 15.918a.6.6 0 01-.575.42h-1.32l-.99 3.06a.6.6 0 01-1.14 0l-.99-3.06H10.8a.6.6 0 01-.484-.972l4.2-5.76a.6.6 0 011.09.245l.9 6.42a.6.6 0 01-.366.647zM12 3a1.5 1.5 0 110 3 1.5 1.5 0 010-3z"/></svg></span><div className="stack-name">Kubernetes</div><div className="stack-category">Orchestration</div></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#231f20"><path d="M9.522 0v3.283a1.505 1.505 0 00-.865.75L5.55 2.62a1.548 1.548 0 10-.633 1.108l3.117 1.418a1.51 1.51 0 000 .706L4.917 7.27a1.548 1.548 0 10.633 1.108l3.108-1.412a1.5 1.5 0 00.864.75v3.283a1.548 1.548 0 101.108 0V7.716a1.5 1.5 0 00.864-.75l3.108 1.412a1.548 1.548 0 10.634-1.108l-3.118-1.418a1.51 1.51 0 000-.706l3.117-1.417a1.548 1.548 0 10-.633-1.108l-3.108 1.412a1.505 1.505 0 00-.864-.75V0a1.548 1.548 0 00-1.108 0z"/></svg></span><div className="stack-name">Apache Kafka</div><div className="stack-category">Messaging</div><span className="stack-badge">Core</span></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#dc382d"><path d="M10.5 20.32c-4.34-1.531-7.34-3.867-7.34-6.732 0-3.987 5.77-7.222 12.883-7.222 7.114 0 12.884 3.235 12.884 7.222 0 2.865-3 5.2-7.34 6.732" transform="scale(.72) translate(3 3)"/><path d="M12 2L1 7l11 5 11-5-11-5zM1 12l11 5 11-5M1 17l11 5 11-5"/></svg></span><div className="stack-name">Redis</div><div className="stack-category">Cache / Queue</div></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#4479a1"><path d="M16.405 5.501c-.115 0-.193.014-.274.033v.013h.014c.054.104.146.18.214.273.054.107.1.214.154.32l.014-.015c.094-.066.14-.172.14-.333-.04-.047-.046-.094-.08-.14-.04-.067-.126-.1-.18-.153zM5.77 18.695h-.927a50.854 50.854 0 00-.27-4.41h-.008l-1.41 4.41H2.45l-1.4-4.41h-.01a72.892 72.892 0 00-.195 4.41H0c.055-1.966.192-3.81.41-5.53h1.15l1.335 4.064h.008l1.347-4.064h1.095c.242 2.11.384 3.955.428 5.53zm4.017-4.08c-.378 2.045-.876 3.533-1.492 4.46-.482.716-1.01 1.073-1.583 1.073a1.32 1.32 0 01-.7-.213v-.494c.105.014.226.02.362.02.276 0 .5-.075.65-.226.185-.174.278-.363.278-.573 0-.144-.075-.44-.22-.887l-.983-3.16h.955l.706 2.372c.16.53.226.9.204 1.114.4-1.06.677-2.216.836-3.486zm-4.5 0c-.006-.03-.01-.056-.017-.086h-.87l-.29.884h-.9l1.29-4.048c.006-.028.014-.055.02-.083h.985c.007.028.013.055.02.083l1.303 4.048h-.913zm10.514 4.08a5.79 5.79 0 01-1.328.15c-.673 0-1.19-.19-1.55-.577-.36-.386-.54-.917-.54-1.593 0-.71.187-1.283.56-1.72.375-.437.887-.655 1.537-.655.328 0 .698.06 1.11.183v.573c-.375-.183-.72-.274-1.036-.274-.44 0-.79.145-1.05.435-.26.29-.39.673-.39 1.15 0 .467.128.834.383 1.1.256.267.6.4 1.033.4.31 0 .627-.077.95-.23zm5.4-3.63c-.15.026-.288.038-.412.038-.14 0-.31-.024-.51-.073v-.42c.126.014.244.02.354.02.245 0 .467-.09.665-.27.198-.18.297-.4.297-.66 0-.53-.36-.796-1.08-.796-.28 0-.545.043-.79.13v-.535c.293-.083.586-.124.876-.124.61 0 1.077.135 1.4.406.323.27.484.643.484 1.12 0 .38-.107.7-.32.96-.216.26-.505.42-.865.48v.02c.4.06.712.22.937.48.226.26.34.586.34.977 0 .506-.185.912-.554 1.216-.37.303-.87.455-1.5.455-.318 0-.606-.038-.865-.113v-.55c.276.09.55.135.822.135.406 0 .724-.1.955-.302.23-.202.346-.48.346-.834 0-.68-.487-1.02-1.462-1.02z"/></svg></span><div className="stack-name">MySQL</div><div className="stack-category">Database</div></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#47a248"><path d="M17.193 9.555c-1.264-5.58-4.252-7.414-4.573-8.115-.28-.394-.53-.954-.735-1.44-.036.495-.055.685-.523 1.184-.723.566-4.438 3.682-4.74 10.02-.282 5.912 4.27 9.435 4.888 9.884l.07.05A73.49 73.49 0 0111.91 24h.481c.114-1.032.284-2.056.51-3.07.417-.14.85-.335 1.297-.593 3.318-1.92 5.598-5.83 5.598-9.905 0-.652-.052-1.29-.15-1.9z"/></svg></span><div className="stack-name">MongoDB</div><div className="stack-category">NoSQL</div></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#e6522c"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 3.6a8.4 8.4 0 110 16.8 8.4 8.4 0 010-16.8zM12 6a6 6 0 100 12 6 6 0 000-12zm0 2.5a3.5 3.5 0 110 7 3.5 3.5 0 010-7z"/></svg></span><div className="stack-name">Prometheus</div><div className="stack-category">Monitoring</div></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#f46800"><path d="M21.1 10.6c-.05-.5-.14-1.09-.31-1.74a8.9 8.9 0 00-.72-1.82 9.9 9.9 0 00-1.2-1.76c.15-.6.4-1.75.02-2.23-.42-.55-1.67-.1-2.24.16a9.6 9.6 0 00-1.85-.7A11.5 11.5 0 0013.1.42C12.9.1 12.5 0 12 0s-.9.1-1.1.42c-.5.32-.9.9-1.7 2.13-.6.13-1.2.36-1.85.7-.57-.26-1.82-.71-2.24-.16-.38.48-.13 1.63.02 2.23a9.9 9.9 0 00-1.2 1.76 8.9 8.9 0 00-.72 1.82c-.17.65-.26 1.24-.31 1.74C2.4 11 2 11.4 2 12s.4 1 .9 1.4c.05.5.14 1.09.31 1.74.16.62.4 1.24.72 1.82.34.63.75 1.22 1.2 1.76-.15.6-.4 1.75-.02 2.23.42.55 1.67.1 2.24-.16.57.34 1.19.53 1.85.7.8 1.23 1.2 1.81 1.7 2.13.2.32.6.42 1.1.42s.9-.1 1.1-.42c.5-.32.9-.9 1.7-2.13.66-.17 1.28-.36 1.85-.7.57.26 1.82.71 2.24.16.38-.48.13-1.63-.02-2.23.45-.54.86-1.13 1.2-1.76.32-.58.56-1.2.72-1.82.17-.65.26-1.24.31-1.74.5-.4.9-.8.9-1.4s-.4-1-.9-1.4z"/></svg></span><div className="stack-name">Grafana</div><div className="stack-category">Observability</div></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#4d4d4d"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 3a9 9 0 110 18 9 9 0 010-18zm0 3a1.5 1.5 0 00-1.5 1.5V11H9a1.5 1.5 0 000 3h1.5v3.5a1.5 1.5 0 003 0V14H15a1.5 1.5 0 000-3h-1.5V7.5A1.5 1.5 0 0012 6z"/></svg></span><div className="stack-name">Keycloak</div><div className="stack-category">Auth / IAM</div></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#6db33f"><path d="M12 0L2 5v6c0 6.075 4.267 11.716 10 13 5.733-1.284 10-6.925 10-13V5l-10-5zm-1.2 17.4l-4.2-4.2 1.4-1.4 2.8 2.8 6.2-6.2 1.4 1.4-7.6 7.6z"/></svg></span><div className="stack-name">Spring Security</div><div className="stack-category">Security</div></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#339933"><path d="M12 21.985c-.275 0-.532-.074-.772-.202l-2.439-1.448c-.365-.203-.182-.276-.072-.313.496-.165.588-.202 1.101-.495.056-.037.129-.02.185.017l1.87 1.12c.074.036.166.036.221 0l7.319-4.237c.074-.036.11-.11.11-.202V7.768c0-.092-.036-.166-.11-.202l-7.319-4.219c-.073-.037-.165-.037-.221 0L4.552 7.566c-.073.036-.11.129-.11.202v8.457c0 .073.037.166.11.202l2.008 1.157c1.083.548 1.762-.095 1.762-.735V8.502c0-.11.091-.221.22-.221h.936c.108 0 .22.092.22.221v8.347c0 1.449-.788 2.294-2.164 2.294-.422 0-.752 0-1.688-.46l-1.925-1.099a1.55 1.55 0 01-.771-1.34V7.786c0-.55.293-1.064.771-1.34l7.316-4.237a1.637 1.637 0 011.544 0l7.317 4.237c.479.276.771.79.771 1.34v8.458c0 .549-.293 1.063-.771 1.34l-7.317 4.237c-.241.11-.516.164-.773.164zm2.256-5.816c-3.21 0-3.87-1.468-3.87-2.714 0-.11.092-.221.221-.221h.955c.11 0 .202.073.202.184.147.977.568 1.449 2.512 1.449 1.54 0 2.201-.35 2.201-1.175 0-.477-.183-.825-2.586-1.065-1.999-.2-3.245-.643-3.245-2.238 0-1.485 1.246-2.366 3.339-2.366 2.347 0 3.503.809 3.649 2.568a.226.226 0 01-.221.24h-.955a.203.203 0 01-.202-.164c-.221-1.024-.789-1.357-2.293-1.357-1.688 0-1.883.587-1.883 1.027 0 .532.239.696 2.513.99 2.256.293 3.319.715 3.319 2.294-.02 1.615-1.339 2.531-3.649 2.531z"/></svg></span><div className="stack-name">Node.js</div><div className="stack-category">Runtime</div></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#61dafb"><circle cx="12" cy="12" r="2.2"/><g fill="none" stroke="#61dafb" strokeWidth="1"><ellipse cx="12" cy="12" rx="11" ry="4.2"/><ellipse cx="12" cy="12" rx="11" ry="4.2" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="11" ry="4.2" transform="rotate(120 12 12)"/></g></svg></span><div className="stack-name">React</div><div className="stack-category">Frontend</div></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#fcc624"><path d="M12.5 0c-.5 1.5-.7 2.2-1.5 3.2-.7.9-1.7 1.6-2.5 2.6C7.3 7.2 6.7 9 6.9 11c.1 1-.1 1.8-.6 2.6-.4.7-1 1.2-1.4 1.9-1 1.6-.9 3.5.1 5 .9 1.4 2.5 2 4.1 2 .6 0 1.2-.1 1.7-.4.5-.2 1-.6 1.6-.6.5 0 1 .3 1.4.5.6.3 1.2.5 1.9.5 1.6 0 3.1-.8 4-2.2.9-1.4 1-3.2.2-4.7-.4-.8-1-1.4-1.3-2.2-.4-.9-.4-1.9-.2-2.9.3-1.5.1-3-.7-4.3-.8-1.3-1.9-2.2-2.7-3.5C13 1.8 12.8.9 12.5 0z"/></svg></span><div className="stack-name">Linux</div><div className="stack-category">OS / DevOps</div></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#f05032"><path d="M23.546 10.93L13.067.452c-.604-.603-1.582-.603-2.188 0L8.708 2.627l2.76 2.76a1.55 1.55 0 011.945 1.977l2.66 2.66a1.548 1.548 0 11-.933.87l-2.48-2.48v6.53a1.55 1.55 0 11-1.276-.043V8.028a1.55 1.55 0 01-.85-2.028L7.803 3.267.452 10.618a1.548 1.548 0 000 2.188l10.48 10.48a1.548 1.548 0 002.188 0l10.426-10.426a1.548 1.548 0 000-2.188"/></svg></span><div className="stack-name">Git</div><div className="stack-category">Version Control</div></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#f7df1e"><path d="M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.386.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z"/></svg></span><div className="stack-name">JavaScript</div><div className="stack-category">Language</div></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#ffffff"><path d="M24 18.588a1.529 1.529 0 01-1.895-.72l-3.45-4.771-.5-.667-4.003 5.444a1.466 1.466 0 01-1.802.708l5.158-6.92-4.798-6.251a1.595 1.595 0 011.9.666l3.576 4.83 3.596-4.81a1.435 1.435 0 011.788-.668L21.708 7.9l-2.522 3.283a.666.666 0 000 .994l4.804 6.412zM.002 11.576l.42-2.075c1.154-4.103 5.858-5.81 9.094-3.27 1.895 1.489 2.368 3.597 2.275 5.973H1.116C.943 16.447 4.005 19.009 7.92 17.7a4.078 4.078 0 002.582-2.876c.207-.666.548-.78 1.174-.588a5.417 5.417 0 01-2.589 3.957 6.272 6.272 0 01-7.306-.933 6.575 6.575 0 01-1.64-3.858c0-.235-.08-.455-.134-.666.001-.575.001-1.14.001-1.559zm1.13-.187h9.348c-.048-3.51-2.28-5.926-5.32-5.94-3.365-.012-5.976 2.286-6.028 5.938z"/></svg></span><div className="stack-name">Express</div><div className="stack-category">Framework</div></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#ff6c37"><path d="M13.527.099C6.955-.744.942 3.9.099 10.473c-.843 6.572 3.8 12.584 10.373 13.428 6.573.843 12.587-3.801 13.428-10.373C24.744 6.955 20.101.943 13.527.099zm2.471 7.485a.855.855 0 01-.593-.24l-1.549-1.5-3.203 3.202a.856.856 0 01-1.212 0 .858.858 0 010-1.212l3.201-3.204-1.62-1.618a.634.634 0 01.088-.968 6.986 6.986 0 018.435 1.05 6.987 6.987 0 011.049 8.435.633.633 0 01-.968.088l-1.618-1.618-3.209 3.199a.855.855 0 01-1.211 0 .857.857 0 010-1.212l3.207-3.198-1.5-1.55a.858.858 0 01.633-.234h.081zm-2.28 5.021l3.2-3.201a.858.858 0 011.212 1.212l-3.201 3.201 1.62 1.618a.634.634 0 01-.089.968 6.985 6.985 0 01-8.434-1.05 6.987 6.987 0 01-1.05-8.434.634.634 0 01.968-.089l1.618 1.62 3.198-3.208a.856.856 0 011.212 1.211l-3.198 3.207 1.55 1.5a.858.858 0 01-.234 1.421z"/></svg></span><div className="stack-name">Postman</div><div className="stack-category">API Testing</div></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#c71a36"><path d="M22.902 8.244c-.02-.135-.033-.276-.093-.395-.06-.126-.153-.226-.243-.327a1.028 1.028 0 00-.196-.2c-.076-.055-.163-.09-.246-.133a15.66 15.66 0 00-.315-.18l-8.97-4.98a1.03 1.03 0 00-.995 0l-8.97 4.98-.315.18c-.083.043-.17.078-.246.133a1.028 1.028 0 00-.196.2c-.09.101-.183.201-.243.327-.06.119-.073.26-.093.395a.888.888 0 00-.016.16v9.99c0 .333.18.64.47.804l8.97 4.98c.153.085.323.128.492.128s.339-.043.492-.128l8.97-4.98a.919.919 0 00.47-.804v-9.99a.888.888 0 00-.016-.16z"/></svg></span><div className="stack-name">Maven</div><div className="stack-category">Build Tool</div></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent2)" strokeWidth="1.6"><circle cx="12" cy="12" r="9"/><path d="M4 12h16M12 3a15 15 0 010 18M12 3a15 15 0 000 18"/></svg></span><div className="stack-name">REST API</div><div className="stack-category">Architecture</div><span className="stack-badge">Core</span></div>
    <div className="stack-card"><span className="stack-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="#ff9900"><path d="M6.763 10.036c0 .296.032.535.088.71.064.176.144.368.256.576.04.063.056.127.056.183 0 .08-.048.16-.152.24l-.503.335a.383.383 0 01-.208.072c-.08 0-.16-.04-.239-.112a2.47 2.47 0 01-.287-.375 6.18 6.18 0 01-.248-.471c-.622.734-1.405 1.101-2.347 1.101-.671 0-1.205-.191-1.596-.574-.391-.384-.591-.894-.591-1.533 0-.678.239-1.229.726-1.644.487-.415 1.133-.623 1.955-.623.272 0 .551.024.846.064.296.04.6.104.918.176v-.583c0-.607-.127-1.029-.375-1.269-.255-.239-.686-.351-1.302-.351-.28 0-.567.031-.863.103-.295.072-.583.16-.862.272a2.287 2.287 0 01-.28.104.489.489 0 01-.127.023c-.111 0-.167-.08-.167-.247v-.391c0-.128.016-.224.056-.28a.606.606 0 01.223-.167c.28-.144.615-.264 1.005-.36a4.84 4.84 0 011.245-.151c.95 0 1.644.216 2.091.647.44.43.662 1.085.662 1.963v2.586zm-3.24 1.214c.263 0 .535-.048.822-.144.288-.096.543-.271.758-.51.128-.152.224-.32.272-.512.047-.191.08-.423.08-.694v-.335a6.66 6.66 0 00-.735-.136 6.02 6.02 0 00-.75-.048c-.535 0-.926.104-1.19.32-.263.215-.39.518-.39.917 0 .375.095.655.295.846.191.2.472.296.838.296zm6.41.862c-.144 0-.24-.024-.304-.08-.064-.048-.12-.16-.168-.311L7.586 5.55a1.398 1.398 0 01-.072-.32c0-.128.064-.2.191-.2h.783c.151 0 .255.025.31.08.065.048.113.16.16.312l1.342 5.284 1.245-5.284c.04-.16.088-.264.151-.312a.549.549 0 01.32-.08h.638c.152 0 .256.025.32.08.063.048.119.16.151.312l1.261 5.348 1.381-5.348c.048-.16.104-.264.16-.312a.52.52 0 01.311-.08h.743c.127 0 .199.065.199.2 0 .04-.008.08-.016.128a1.133 1.133 0 01-.056.2l-1.925 6.176c-.048.16-.104.263-.168.311a.51.51 0 01-.303.08h-.687c-.151 0-.255-.024-.32-.08-.063-.056-.119-.16-.151-.32L12.06 6.72l-1.229 5.15c-.04.16-.088.264-.151.32-.064.056-.176.08-.32.08h-.687zm10.264.216a5.191 5.191 0 01-1.213-.144c-.391-.096-.695-.2-.895-.32-.127-.072-.215-.152-.247-.223a.567.567 0 01-.048-.223v-.407c0-.167.064-.247.183-.247.048 0 .096.008.144.024.048.016.12.048.2.08.271.12.567.216.878.28.32.064.63.096.95.096.502 0 .894-.088 1.165-.264a.86.86 0 00.415-.758.777.777 0 00-.215-.559c-.144-.151-.415-.287-.807-.415l-1.157-.36c-.583-.183-1.014-.454-1.277-.813a1.902 1.902 0 01-.4-1.157c0-.335.073-.63.216-.886.144-.255.335-.479.575-.654.24-.184.51-.32.83-.415.32-.096.655-.136 1.006-.136.176 0 .359.008.535.032.183.024.35.056.518.088.16.04.312.08.455.127.144.048.256.096.336.144a.69.69 0 01.24.2.43.43 0 01.071.263v.375c0 .168-.064.256-.184.256a.83.83 0 01-.303-.096 3.652 3.652 0 00-1.532-.311c-.455 0-.815.071-1.062.223-.248.152-.375.383-.375.71 0 .224.08.416.24.567.159.152.454.304.878.44l1.133.359c.575.184.99.44 1.237.767.247.327.367.702.367 1.117 0 .343-.072.655-.207.926-.144.272-.336.51-.583.703-.248.2-.543.343-.886.447-.36.111-.734.167-1.14.167zM21.698 17.132c-2.626 1.94-6.442 2.969-9.722 2.969-4.598 0-8.74-1.7-11.87-4.526-.247-.223-.024-.527.272-.351 3.384 1.963 7.559 3.153 11.877 3.153 2.914 0 6.114-.607 9.061-1.852.439-.2.814.287.382.607zM22.792 15.884c-.336-.43-2.22-.207-3.074-.103-.255.032-.295-.192-.063-.36 1.5-1.053 3.966-.75 4.253-.399.287.36-.08 2.826-1.485 4.007-.215.184-.423.088-.327-.151.32-.79 1.03-2.57.696-2.994z"/></svg></span><div className="stack-name">AWS</div><div className="stack-category">Cloud</div></div>
  </div>
</section>


<section id="projects">
  <div className="grid-bg"></div>
  <div className="section-label">Work</div>
  <h2 className="section-title fade-up">Featured projects</h2>
  <p className="section-sub fade-up">Production-ready systems built to demonstrate real-world backend engineering skills.</p>
  
  <div className="projects-grid">

    
    <div className="project-card fade-up">
      <div className="project-header">
        <div className="project-icon java">⚡</div>
        <div className="project-meta">
          <div className="project-num">01 / Java · Spring Boot · Kafka</div>
          <div className="project-title">Home Energy Tracker</div>
          <div className="project-desc">Production-grade 7-service microservices platform for real-time home energy monitoring, alerting, and analytics — with full observability stack.</div>
        </div>
        <div className="project-status">Live on GitHub</div>
      </div>
      <div className="project-body">
        <div>
          <ul className="features-list">
            <li><span className="feature-dot"></span>7 Spring Boot microservices with service discovery via Eureka</li>
            <li><span className="feature-dot"></span>Apache Kafka event streaming — 140K+ messages processed</li>
            <li><span className="feature-dot"></span>Keycloak IAM with OIDC-based authentication</li>
            <li><span className="feature-dot"></span>InfluxDB time-series storage for energy data points</li>
            <li><span className="feature-dot"></span>Prometheus + Grafana full observability dashboard</li>
            <li><span className="feature-dot"></span>95 automated alert emails via notification service</li>
            <li><span className="feature-dot"></span>Resilience4j circuit breakers and retry patterns</li>
            <li><span className="feature-dot"></span>Docker Compose multi-container orchestration</li>
          </ul>
          <div className="project-tech-stack">
            <span className="project-tag">Java 21</span>
            <span className="project-tag">Spring Boot 3</span>
            <span className="project-tag">Apache Kafka</span>
            <span className="project-tag">InfluxDB</span>
            <span className="project-tag">Keycloak</span>
            <span className="project-tag">Docker</span>
            <span className="project-tag">Prometheus</span>
            <span className="project-tag">Grafana</span>
            <span className="project-tag">MySQL</span>
            <span className="project-tag">Resilience4j</span>
          </div>
        </div>
        <div className="project-metrics">
          <div className="metric-item">
            <div className="metric-label">kafka messages processed</div>
            <div className="metric-value">140,000<span>+ events</span></div>
          </div>
          <div className="metric-item">
            <div className="metric-label">microservices running</div>
            <div className="metric-value">7<span>services</span></div>
          </div>
          <div className="metric-item">
            <div className="metric-label">automated alerts fired</div>
            <div className="metric-value">95<span>emails</span></div>
          </div>
          <div className="metric-item">
            <div className="metric-label">deployment</div>
            <div className="metric-value" style={{fontSize:'16px'}}>Docker Compose<span>verified</span></div>
          </div>
        </div>
      </div>
      <div className="project-footer">
        <a href="https://github.com/haleem-07/home-energy-tracker" target="_blank" rel="noopener" className="btn-primary" style={{fontSize:'13px',padding:'9px 18px'}}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
          GitHub Repo
        </a>
      </div>
    </div>

    
    <div className="project-card fade-up">
      <div className="project-header">
        <div className="project-icon spring">🛡️</div>
        <div className="project-meta">
          <div className="project-num">02 / Spring Security · JWT · OAuth2</div>
          <div className="project-title">Hospital Management System</div>
          <div className="project-desc">Full-stack hospital backend with enterprise-grade security — role-based access, JWT tokens, OAuth2 flows, and 20+ REST APIs for clinical operations.</div>
        </div>
        <div className="project-status">Complete</div>
      </div>
      <div className="project-body">
        <div>
          <ul className="features-list">
            <li><span className="feature-dot"></span>Spring Security with JWT authentication and OAuth2 authorization</li>
            <li><span className="feature-dot"></span>Role-based access: Admin, Doctor, Patient</li>
            <li><span className="feature-dot"></span>20+ REST APIs for patient, appointment, and billing management</li>
            <li><span className="feature-dot"></span>Token refresh flow with secure cookie handling</li>
            <li><span className="feature-dot"></span>MySQL with JPA/Hibernate ORM and migration scripts</li>
          </ul>
          <div className="project-tech-stack">
            <span className="project-tag">Spring Boot</span>
            <span className="project-tag">Spring Security</span>
            <span className="project-tag">JWT</span>
            <span className="project-tag">OAuth2</span>
            <span className="project-tag">RBAC</span>
            <span className="project-tag">MySQL</span>
            <span className="project-tag">JPA / Hibernate</span>
          </div>
        </div>
        <div className="project-metrics">
          <div className="metric-item">
            <div className="metric-label">REST endpoints</div>
            <div className="metric-value">20+<span>APIs</span></div>
          </div>
          <div className="metric-item">
            <div className="metric-label">user roles supported</div>
            <div className="metric-value">3<span>roles</span></div>
          </div>
          <div className="metric-item">
            <div className="metric-label">auth mechanism</div>
            <div className="metric-value" style={{fontSize:'15px'}}>JWT + OAuth2<span>secured</span></div>
          </div>
        </div>
      </div>
      <div className="project-footer">
        <a href="https://github.com/haleem-07/hospital-management-system" target="_blank" rel="noopener" className="btn-primary" style={{fontSize:'13px',padding:'9px 18px'}}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
          GitHub Repo
        </a>
      </div>
    </div>

    
    <div className="project-card fade-up">
      <div className="project-header">
        <div className="project-icon node">🎯</div>
        <div className="project-meta">
          <div className="project-num">03 / MERN · Real-time · AI-powered</div>
          <div className="project-title">Talent IQ — Interview Platform</div>
          <div className="project-desc">Full-stack mock interview SaaS platform with live 1:1 video, DSA coding environment, background job queues, and AI-driven feedback.</div>
        </div>
        <div className="project-status">Built</div>
      </div>
      <div className="project-body">
        <div>
          <ul className="features-list">
            <li><span className="feature-dot"></span>Real-time 1:1 video interviews via Stream Video API</li>
            <li><span className="feature-dot"></span>In-browser DSA coding environment with multi-language support</li>
            <li><span className="feature-dot"></span>Clerk authentication with social login and session management</li>
            <li><span className="feature-dot"></span>Inngest background job orchestration for async workflows</li>
            <li><span className="feature-dot"></span>MongoDB Atlas for scalable document storage</li>
            <li><span className="feature-dot"></span>React 19 + Vite frontend with modern UI patterns</li>
          </ul>
          <div className="project-tech-stack">
            <span className="project-tag">React 19</span>
            <span className="project-tag">Node.js</span>
            <span className="project-tag">Express</span>
            <span className="project-tag">MongoDB</span>
            <span className="project-tag">Clerk Auth</span>
            <span className="project-tag">Stream Video</span>
            <span className="project-tag">Inngest</span>
            <span className="project-tag">Vite</span>
          </div>
        </div>
        <div className="project-metrics">
          <div className="metric-item">
            <div className="metric-label">interview modes</div>
            <div className="metric-value">3<span>types</span></div>
          </div>
          <div className="metric-item">
            <div className="metric-label">video tech</div>
            <div className="metric-value" style={{fontSize:'15px'}}>Stream API<span>real-time</span></div>
          </div>
          <div className="metric-item">
            <div className="metric-label">background jobs</div>
            <div className="metric-value" style={{fontSize:'15px'}}>Inngest<span>async</span></div>
          </div>
        </div>
      </div>
      <div className="project-footer">
        <a href="https://github.com/haleem-07/Talent-IQ" target="_blank" rel="noopener" className="btn-primary" style={{fontSize:'13px',padding:'9px 18px'}}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
          GitHub Repo
        </a>
        <a href="https://talent-iq-wheat.vercel.app/" target="_blank" rel="noopener" className="btn-ghost" style={{fontSize:'13px',padding:'9px 18px'}}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><path d="M15 3h6v6"/><path d="M10 14L21 3"/></svg>
          Live Demo
        </a>
      </div>
    </div>

    
    <div className="project-card fade-up">
      <div className="project-header">
        <div className="project-icon spring">🔗</div>
        <div className="project-meta">
          <div className="project-num">04 / React · Spring Boot · MySQL</div>
          <div className="project-title">URL Shortener</div>
          <div className="project-desc">Full-stack URL shortening application with a React frontend and Spring Boot backend, tracking click counts per shortened link.</div>
        </div>
        <div className="project-status">Built</div>
      </div>
      <div className="project-body">
        <div>
          <ul className="features-list">
            <li><span className="feature-dot"></span>URL shortening with unique short code generation</li>
            <li><span className="feature-dot"></span>Simple dashboard showing click count per shortened URL</li>
            <li><span className="feature-dot"></span>React frontend for creating and managing short links</li>
            <li><span className="feature-dot"></span>Spring Boot REST API for link creation and redirection</li>
            <li><span className="feature-dot"></span>MySQL persistence for links and click data</li>
          </ul>
          <div className="project-tech-stack">
            <span className="project-tag">React</span>
            <span className="project-tag">Spring Boot</span>
            <span className="project-tag">MySQL</span>
            <span className="project-tag">REST API</span>
          </div>
        </div>
        <div className="project-metrics">
          <div className="metric-item">
            <div className="metric-label">rest apis</div>
            <div className="metric-value">REST<span>endpoints</span></div>
          </div>
          <div className="metric-item">
            <div className="metric-label">frontend</div>
            <div className="metric-value" style={{fontSize:'16px'}}>React<span>UI</span></div>
          </div>
          <div className="metric-item">
            <div className="metric-label">insights</div>
            <div className="metric-value" style={{fontSize:'16px'}}>Click Count<span>dashboard</span></div>
          </div>
        </div>
      </div>
      <div className="project-footer">
        <a href="https://github.com/haleem-07/Url-Shortener" target="_blank" rel="noopener" className="btn-primary" style={{fontSize:'13px',padding:'9px 18px'}}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
          GitHub Repo
        </a>
      </div>
    </div>

  </div>
</section>






<section id="education">
  <div className="grid-bg"></div>
  <div className="section-label">Academics</div>
  <h2 className="section-title fade-up">Education</h2>
  <div className="certs-grid fade-up">
    <div className="cert-card">
      <div className="cert-icon java">🎓</div>
      <div className="cert-info">
        <div className="cert-title">Master of Computer Applications (MCA)</div>
        <div className="cert-issuer">JSS Academy of Technical Education, Noida</div>
        <div className="cert-id">2024–2026 · CGPA: 7.82 / 10.0</div>
        <span className="cert-badge">Final Year</span>
      </div>
    </div>
    <div className="cert-card">
      <div className="cert-icon hr">🎓</div>
      <div className="cert-info">
        <div className="cert-title">Bachelor of Computer Applications (BCA)</div>
        <div className="cert-issuer">Prof. Rajendra Singh University, Prayagraj</div>
        <div className="cert-id">2021–2024 · CGPA: 7.23 / 10.0</div>
        <span className="cert-badge">Graduated</span>
      </div>
    </div>
  </div>
</section>


<section id="certs">
  <div className="grid-bg"></div>
  <div className="section-label">Credentials</div>
  <h2 className="section-title fade-up">Certifications</h2>
  <div className="certs-grid fade-up">
    <a href="https://www.hackerrank.com/certificates/46fca7038970" target="_blank" rel="noopener" className="cert-card">
      <div className="cert-icon java">☕</div>
      <div className="cert-info">
        <div className="cert-title">Java (Basic) Certificate</div>
        <div className="cert-issuer">HackerRank</div>
        <div className="cert-id">ID: 46FCA7038970</div>
        <span className="cert-badge">Verified ↗</span>
      </div>
    </a>
    <a href="https://www.hackerrank.com/certificates/dc15ca9f523b" target="_blank" rel="noopener" className="cert-card">
      <div className="cert-icon hr">🏆</div>
      <div className="cert-info">
        <div className="cert-title">Software Engineering Certificate</div>
        <div className="cert-issuer">HackerRank</div>
        <div className="cert-id">ID: DC15CA9F523B</div>
        <span className="cert-badge">Verified ↗</span>
      </div>
    </a>

  </div>
</section>


<section id="contact">
  <div className="section-label">Get in Touch</div>
  <h2 className="section-title fade-up">Let's build something<br/>great together</h2>
  <div className="contact-grid">
    <form className="contact-form fade-up" id="contact-form" noValidate>
      <div className="form-group">
        <label className="form-label">Your Name</label>
        <input type="text" className="form-input" id="cf-name" name="name" placeholder="Jane Smith" required/>
      </div>
      <div className="form-group">
        <label className="form-label">Email</label>
        <input type="email" className="form-input" id="cf-email" name="email" placeholder="jane@company.com" required/>
      </div>
      <div className="form-group">
        <label className="form-label">Subject</label>
        <input type="text" className="form-input" id="cf-subject" name="title" placeholder="Backend Developer Role at Acme Corp" required/>
      </div>
      <div className="form-group">
        <label className="form-label">Message</label>
        <textarea className="form-input" id="cf-message" name="message" placeholder="Tell me about the role or project..." required></textarea>
      </div>
      <button type="submit" className="btn-primary" id="cf-submit" style={{width:'100%',justifyContent:'center',fontSize:'14px'}}>
        <span id="cf-submit-text">Send Message</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
      </button>
    </form>
    <div className="contact-info fade-up">
      <h3>Open for backend<br/>engineering roles</h3>
      <p>Targeting entry-level SDE / Java Backend Developer positions across India. Open to relocation — PAN India. Available to join immediately after MCA graduation in 2026.</p>
      <div className="social-links">
        <div className="social-link">
          <a href="https://github.com/haleem-07" target="_blank" rel="noopener" className="social-link-main">
            <div className="social-icon gh">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
            </div>
            <div>
              <div className="social-text-label">GitHub</div>
              <div className="social-text-val">github.com/haleem-07</div>
            </div>
          </a>
          <button type="button" className="copy-btn" data-copy="https://github.com/haleem-07" aria-label="Copy GitHub link">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
          </button>
        </div>
        <div className="social-link">
          <a href="https://www.linkedin.com/in/mohd-haleem-2a108627a/" target="_blank" rel="noopener" className="social-link-main">
            <div className="social-icon li">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#0a66c2"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
            </div>
            <div>
              <div className="social-text-label">LinkedIn</div>
              <div className="social-text-val">Mohammad Haleem</div>
            </div>
          </a>
          <button type="button" className="copy-btn" data-copy="https://www.linkedin.com/in/mohd-haleem-2a108627a/" aria-label="Copy LinkedIn link">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
          </button>
        </div>
        <div className="social-link">
          <a href="mailto:mdhaleem206@gmail.com" className="social-link-main">
            <div className="social-icon em">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent2)" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
            </div>
            <div>
              <div className="social-text-label">Email</div>
              <div className="social-text-val">mdhaleem206@gmail.com</div>
            </div>
          </a>
          <button type="button" className="copy-btn" data-copy="mdhaleem206@gmail.com" aria-label="Copy email address">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
          </button>
        </div>
        <div className="social-link">
          <div className="social-link-main" style={{cursor:'default'}}>
            <div className="social-icon" style={{background:'rgba(245,158,11,0.1)',border:'1px solid rgba(245,158,11,0.2)'}}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--orange)" strokeWidth="2"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
            </div>
            <div>
              <div className="social-text-label">Location</div>
              <div className="social-text-val">Noida / Delhi-NCR, India</div>
            </div>
          </div>
        </div>
      </div>
      <div style={{marginTop:'24px'}}>
        <a href="https://drive.google.com/file/d/1_2aN96YdH5mxBo3o0K5Q_IicyMGKmwYi/view?usp=drivesdk" target="_blank" rel="noopener" className="btn-primary" style={{width:'100%',justifyContent:'center'}}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
          Download Resume
        </a>
      </div>
    </div>
  </div>
</section>


<footer style={{flexDirection:'column',gap:'20px',padding:'48px 5% 32px',textAlign:'center'}}>
  <div style={{display:'flex',gap:'16px'}}>
    <a href="https://github.com/haleem-07" target="_blank" rel="noopener" aria-label="GitHub" style={{width:'36px',height:'36px',borderRadius:'9px',display:'flex',alignItems:'center',justifyContent:'center',background:'var(--surface)',border:'1px solid var(--border)'}}><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg></a>
    <a href="https://www.linkedin.com/in/mohd-haleem-2a108627a/" target="_blank" rel="noopener" aria-label="LinkedIn" style={{width:'36px',height:'36px',borderRadius:'9px',display:'flex',alignItems:'center',justifyContent:'center',background:'var(--surface)',border:'1px solid var(--border)'}}><svg width="16" height="16" viewBox="0 0 24 24" fill="#0a66c2"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg></a>
    <a href="mailto:mdhaleem206@gmail.com" aria-label="Email" style={{width:'36px',height:'36px',borderRadius:'9px',display:'flex',alignItems:'center',justifyContent:'center',background:'var(--surface)',border:'1px solid var(--border)'}}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4a2 2 0 01-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg></a>
    <a href="https://drive.google.com/file/d/1_2aN96YdH5mxBo3o0K5Q_IicyMGKmwYi/view?usp=drivesdk" target="_blank" rel="noopener" aria-label="Resume" style={{width:'36px',height:'36px',borderRadius:'9px',display:'flex',alignItems:'center',justifyContent:'center',background:'var(--surface)',border:'1px solid var(--border)'}}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg></a>
  </div>
  <div>
    <div style={{fontSize:'14px',fontWeight:'600',color:'var(--text)'}}>Designed &amp; Developed by Mohammad Haleem</div>
    <div style={{fontSize:'13px',color:'var(--text2)',marginTop:'2px'}}>Backend Engineer · MCA 2026, JSS Noida</div>
  </div>
</footer>


    </>
  )
}

export default App
