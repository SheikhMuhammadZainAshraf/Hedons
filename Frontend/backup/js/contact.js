// hedons - contact page connected to backend

(function(){
  function val(id){ return document.getElementById(id).value.trim(); }

  function setError(field, msg){
    const input = document.getElementById(field);
    const err = document.getElementById('err-'+field);
    if(msg){ input.classList.add('error'); err.textContent = msg; err.classList.add('show'); }
    else { input.classList.remove('error'); err.classList.remove('show'); }
  }

  window.handleContact = async function(e){
    e.preventDefault();
    let ok = true;
    if(val('cname').length<2){ setError('cname','Enter your name'); ok=false; } else setError('cname','');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('cemail'))){ setError('cemail','Valid email required'); ok=false; } else setError('cemail','');
    if(!val('csubject')){ setError('csubject','Choose a topic'); ok=false; } else setError('csubject','');
    if(val('cmsg').length<10){ setError('cmsg','Tell us a bit more (10+ chars)'); ok=false; } else setError('cmsg','');
    if(!ok) return;

    try {
      await HEDONS.api('/contact', {
        method: 'POST',
        body: JSON.stringify({
          name: val('cname'),
          email: val('cemail'),
          subject: val('csubject'),
          message: val('cmsg')
        })
      });
      HEDONS.toast('Thanks - we will be in touch within 24 hours','success');
      document.getElementById('contact-form').reset();
    } catch (error) {
      HEDONS.toast(error.message, 'error');
    }
  };

  document.addEventListener('DOMContentLoaded', async ()=>{
    await HEDONS.init('contact');
    document.querySelectorAll('.acc-head').forEach(h=>h.addEventListener('click', ()=>{
      h.parentElement.classList.toggle('open');
    }));
  });
})();
