// hedons - auth (login + signup) connected to backend JWT API

(function(){
  function val(id){ return document.getElementById(id).value.trim(); }

  function setError(field, msg){
    const input = document.getElementById(field);
    const err = document.getElementById('err-'+field);
    if(!input || !err) return;
    if(msg){ input.classList.add('error'); err.textContent = msg; err.classList.add('show'); }
    else { input.classList.remove('error'); err.classList.remove('show'); }
  }

  window.handleLogin = async function(e){
    e.preventDefault();
    let ok = true;
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('email'))){ setError('email','Enter a valid email'); ok=false; } else setError('email','');
    if(val('password').length < 6){ setError('password','Min 6 characters'); ok=false; } else setError('password','');
    if(!ok) return;

    try {
      const user = await HEDONS.api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: val('email'), password: val('password') })
      });
      HEDONS.setUser({ ...user, createdAt: user.createdAt || new Date().toISOString() });
      await HEDONS.loadUserState();
      HEDONS.toast('Welcome back, ' + user.name.split(' ')[0], 'success');
      setTimeout(()=>location.href='profile.html', 700);
    } catch (error) {
      HEDONS.toast(error.message, 'error');
    }
  };

  function strengthMeter(pw){
    let s = 0;
    if(pw.length >= 8) s++;
    if(/[A-Z]/.test(pw)) s++;
    if(/[0-9]/.test(pw)) s++;
    if(/[^A-Za-z0-9]/.test(pw)) s++;
    return s;
  }

  window.updateStrength = function(){
    const pw = val('password');
    const bar = document.getElementById('strength-bar');
    const lbl = document.getElementById('strength-label');
    if(!bar) return;
    const s = strengthMeter(pw);
    const colors = ['#ef4444','#f59e0b','#facc15','#10b981'];
    const labels = ['Very weak','Weak','Good','Strong'];
    if(pw.length===0){ bar.style.width='0%'; lbl.textContent=''; return; }
    bar.style.width = (s*25)+'%';
    bar.style.background = colors[Math.max(0,s-1)];
    lbl.textContent = labels[Math.max(0,s-1)];
    lbl.style.color = colors[Math.max(0,s-1)];
  };

  window.handleSignup = async function(e){
    e.preventDefault();
    let ok = true;
    if(val('name').length < 2){ setError('name','Enter your name'); ok=false; } else setError('name','');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('email'))){ setError('email','Enter a valid email'); ok=false; } else setError('email','');
    if(val('phone') && !/^[0-9 +\-]{8,}$/.test(val('phone'))){ setError('phone','Enter a valid phone'); ok=false; } else setError('phone','');
    if(val('password').length < 8){ setError('password','At least 8 characters'); ok=false; } else setError('password','');
    if(val('password') !== val('confirm')){ setError('confirm','Passwords do not match'); ok=false; } else setError('confirm','');
    if(!document.getElementById('terms').checked){ HEDONS.toast('Please accept the terms','error'); ok=false; }
    if(!ok) return;

    try {
      const user = await HEDONS.api('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          name: val('name'),
          email: val('email'),
          phone: val('phone'),
          password: val('password')
        })
      });
      HEDONS.setUser({ ...user, createdAt: user.createdAt || new Date().toISOString() });
      await HEDONS.loadUserState();
      HEDONS.toast('Welcome to hedons, ' + user.name.split(' ')[0] + '!', 'success');
      setTimeout(()=>location.href='profile.html', 800);
    } catch (error) {
      if(error.message.toLowerCase().includes('email')) setError('email', error.message);
      HEDONS.toast(error.message, 'error');
    }
  };

  document.addEventListener('DOMContentLoaded', async ()=>{
    await HEDONS.init('');
    document.querySelectorAll('[data-eye-for]').forEach(b=>b.addEventListener('click', ()=>{
      const f = document.getElementById(b.dataset.eyeFor);
      if(!f) return;
      f.type = f.type === 'password' ? 'text' : 'password';
      b.querySelector('i').setAttribute('data-lucide', f.type==='password'?'eye':'eye-off');
      if(window.lucide) lucide.createIcons();
    }));
  });
})();
