const React = window.React;
const HedonsComponents = window.HedonsComponents;
const ReactRouterDOM = window.ReactRouterDOM;

function Login({ ctx }){
  const { Input } = HedonsComponents;
  const [form, setForm] = React.useState({ email:'', password:'' });
  const [submitting, setSubmitting] = React.useState(false);

  async function submit(event){
    event.preventDefault();
    setSubmitting(true);
    try {
      const user = await ctx.api('/auth/login', { method:'POST', body:JSON.stringify(form) });
      ctx.saveUser({ ...user, createdAt:user.createdAt || new Date().toISOString() });
      ctx.notify(user.role === 'admin' ? 'Welcome to admin dashboard' : 'Welcome back');
      ctx.navigate(user.role === 'admin' ? '/admin' : '/profile');
    } catch (error) {
      ctx.notify(error.message || 'Could not sign in', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="py-16">
    <div className="max-w-5xl mx-auto px-4 lg:px-8 grid lg:grid-cols-2 bg-white rounded-3xl overflow-hidden border border-sky-100">
      <form onSubmit={submit} className="p-8 lg:p-12">
        <span className="section-eyebrow">Welcome back</span>
        <h1 className="font-serif text-4xl lg:text-5xl mt-4">Sign in</h1>
        <div className="mt-8 space-y-4">
          <Input label="Email" type="email" value={form.email} onChange={value => setForm({...form, email:value})} />
          <Input label="Password" type="password" value={form.password} onChange={value => setForm({...form, password:value})} />
          <button className="btn btn-primary w-full" disabled={submitting}>{submitting ? 'Signing in...' : 'Sign in'}</button>
        </div>
        <p className="text-sm text-slate-600 mt-7 text-center">No account? <ReactRouterDOM.Link to="/signup" className="text-sky-700 font-semibold">Create one</ReactRouterDOM.Link></p>
      </form>
      <div className="hidden lg:block"><img src="https://images.unsplash.com/photo-1617137968427-85924c800a22?w=900&auto=format&fit=crop&q=80" className="w-full h-full object-cover" /></div>
    </div>
  </main>;
}

window.HedonsPages = { ...(window.HedonsPages || {}), Login };
