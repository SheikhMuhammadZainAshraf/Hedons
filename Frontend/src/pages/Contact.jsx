const React = window.React;
const HedonsComponents = window.HedonsComponents;

function Contact({ ctx }){
  const { Input } = HedonsComponents;
  const [form, setForm] = React.useState({ name:'', email:'', subject:'Order question', message:'' });

  async function send(event){
    event.preventDefault();
    await ctx.api('/contact', { method:'POST', body:JSON.stringify(form) });
    ctx.notify('Thanks. We will be in touch within 24 hours.');
    setForm({ name:'', email:'', subject:'Order question', message:'' });
  }

  return <main className="py-12 lg:py-16">
    <div className="max-w-6xl mx-auto px-4 lg:px-8 grid lg:grid-cols-[1fr_360px] gap-10">
      <form onSubmit={send} className="bg-white p-8 rounded-3xl border border-sky-100">
        <span className="section-eyebrow">Contact</span>
        <h1 className="font-serif text-4xl lg:text-5xl mt-4 mb-6">How can we help?</h1>
        <div className="space-y-4">
          <Input label="Name" value={form.name} onChange={value => setForm({...form, name:value})} />
          <Input label="Email" type="email" value={form.email} onChange={value => setForm({...form, email:value})} />
          <Input label="Subject" value={form.subject} onChange={value => setForm({...form, subject:value})} />
          <label><span className="field-label">Message</span><textarea required rows="6" className="field" value={form.message} onChange={event => setForm({...form, message:event.target.value})}></textarea></label>
          <button className="btn btn-primary">Send message</button>
        </div>
      </form>
      <aside className="bg-sky-50 p-8 rounded-3xl border border-sky-100 self-start">
        <h2 className="font-serif text-2xl mb-4">Store support</h2>
        <p className="text-slate-600">Email: hello@hedons.pk</p>
        <p className="text-slate-600 mt-2">Phone: +92 300 0000000</p>
        <p className="text-slate-600 mt-2">Karachi, Pakistan</p>
      </aside>
    </div>
  </main>;
}

window.HedonsPages = { ...(window.HedonsPages || {}), Contact };
