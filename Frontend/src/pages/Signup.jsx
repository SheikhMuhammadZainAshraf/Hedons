const React = window.React;
const HedonsComponents = window.HedonsComponents;
const ReactRouterDOM = window.ReactRouterDOM;

function Signup({ ctx }){
  const { Input } = HedonsComponents;
  const [form, setForm] = React.useState({ name:'', email:'', phone:'', password:'', confirm:'' });
  const [submitting, setSubmitting] = React.useState(false);

  async function submit(event){
    event.preventDefault();
    if(form.password !== form.confirm){
      ctx.notify('Passwords do not match', 'error');
      return;
    }
    if(form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)){
      ctx.notify('Password must be 8 characters with a letter and number', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const user = await ctx.api('/auth/signup', { method:'POST', body:JSON.stringify(form) });
      ctx.saveUser({ ...user, createdAt:user.createdAt || new Date().toISOString() });
      ctx.notify('Welcome to hedons');
      ctx.navigate('/profile');
    } catch (error) {
      ctx.notify(error.message || 'Could not create account', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="py-16">
    <div className="max-w-5xl mx-auto px-4 lg:px-8 grid lg:grid-cols-2 bg-white rounded-3xl overflow-hidden border border-sky-100">
      <form onSubmit={submit} className="p-8 lg:p-12">
        <span className="section-eyebrow">Join hedons</span>
        <h1 className="font-serif text-4xl lg:text-5xl mt-4">Create account</h1>
        <div className="mt-8 space-y-4">
          <Input label="Full name" value={form.name} onChange={value => setForm({...form, name:value})} />
          <Input label="Phone" value={form.phone} onChange={value => setForm({...form, phone:value})} />
          <Input label="Email" type="email" value={form.email} onChange={value => setForm({...form, email:value})} />
          <Input label="Password" type="password" value={form.password} onChange={value => setForm({...form, password:value})} />
          <Input label="Confirm password" type="password" value={form.confirm} onChange={value => setForm({...form, confirm:value})} />
          <button className="btn btn-primary w-full" disabled={submitting}>{submitting ? 'Creating account...' : 'Create account'}</button>
        </div>
        <p className="text-sm text-slate-600 mt-7 text-center">Already a member? <ReactRouterDOM.Link to="/login" className="text-sky-700 font-semibold">Sign in</ReactRouterDOM.Link></p>
      </form>
      <div className="hidden lg:block"><img src="https://images.unsplash.com/photo-1617137968427-85924c800a22?w=900&auto=format&fit=crop&q=80" className="w-full h-full object-cover" /></div>
    </div>
  </main>;
}

window.HedonsPages = { ...(window.HedonsPages || {}), Signup };
