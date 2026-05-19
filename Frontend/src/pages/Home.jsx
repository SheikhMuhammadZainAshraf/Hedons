const React = window.React;
const HedonsComponents = window.HedonsComponents;
const ReactRouterDOM = window.ReactRouterDOM;

function Home({ ctx }){
  const { Icon, ProductSection } = HedonsComponents;
  const { Link } = ReactRouterDOM;
  const categories = (ctx.categories || []).filter(category => category.isActive !== false);
  const best = ctx.products.filter(product => product.isBestseller).slice(0,4);
  const news = ctx.products.filter(product => product.isNew).slice(0,8);
  const sale = ctx.products.filter(product => product.originalPrice > product.price).slice(0,4);

  return <main>
    <section className="hero" data-testid="hero">
      <div className="hero-grid-bg"></div>
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center relative">
        <div className="fade-up">
          <span className="section-eyebrow">Summer 2026</span>
          <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl leading-[0.95] tracking-tight mt-5 text-ink">
            Cut clean.<br/><span className="text-sky-600">Wear easy.</span>
          </h1>
          <p className="text-lg text-slate-600 mt-6 max-w-md leading-relaxed">A wardrobe that breathes. Linens, soft cottons and a quiet line of sky-tone tailoring, built in Karachi, made for the way you actually live.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/shop" className="btn btn-primary">Shop the edit <Icon name="arrow-right" /></Link>
            <a href="#categories" className="btn btn-outline">Explore categories</a>
          </div>
          <div className="mt-10 flex items-center gap-6">
            <div className="flex -space-x-2">
              <img className="w-9 h-9 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=80&q=80" alt="" />
              <img className="w-9 h-9 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1600486913747-55e5470d6f40?w=80&q=80" alt="" />
              <img className="w-9 h-9 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=80&q=80" alt="" />
            </div>
            <div>
              <div className="flex items-center gap-1">
                {[1,2,3,4,5].map(star => <Icon key={star} name="star" style={{width:14,height:14,fill:'#facc15',color:'#facc15'}} />)}
                <span className="text-sm font-semibold ml-1">4.7</span>
              </div>
              <p className="text-xs text-slate-500">Loved by 12,000+ men</p>
            </div>
          </div>
        </div>
        <div className="relative">
          <div className="aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl shadow-sky-200/60">
            <img src="https://images.unsplash.com/photo-1617137968427-85924c800a22?w=1000&auto=format&fit=crop&q=80" className="w-full h-full object-cover" alt="Hedons summer tailoring" />
          </div>
          <div className="absolute -left-6 lg:-left-10 bottom-10 bg-white rounded-2xl p-4 shadow-xl border border-sky-100 w-48 hidden sm:block">
            <p className="text-xs text-slate-500 uppercase tracking-wider">Bestseller</p>
            <p className="font-serif text-base mt-1">Powder Sky Linen Shirt</p>
            <div className="flex justify-between items-center mt-2">
              <span className="font-semibold">Rs. 4,290</span>
              <Link to="/product/sh-001" className="text-xs text-sky-700 font-semibold hover:underline">View</Link>
            </div>
          </div>
          <div className="absolute -right-3 lg:-right-6 top-10 bg-sky-600 text-white rounded-full px-4 py-3 shadow-xl text-xs font-semibold">
            Free shipping<br/>over Rs. 5,000
          </div>
        </div>
      </div>
    </section>

    <section className="bg-white border-y border-sky-100 py-5 marquee">
      <div className="marquee-track text-sm text-slate-600 font-medium">
        {[
          ['truck','Free delivery over Rs. 5,000'],
          ['package-check','14-day easy returns'],
          ['shield-check','Authentic guarantee'],
          ['badge-check','Designed in Lahore'],
          ['credit-card','Cash on delivery'],
          ['truck','Free delivery over Rs. 5,000'],
          ['package-check','14-day easy returns'],
          ['shield-check','Authentic guarantee'],
          ['badge-check','Designed in Lahore']
        ].map((item, index) => <span key={index} className="flex items-center gap-3"><Icon name={item[0]} style={{width:18,height:18,color:'#0284c7'}} /> {item[1]}</span>)}
      </div>
    </section>

    <section id="categories" className="py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-10">
          <div>
            <span className="section-eyebrow">Shop by category</span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3">Find your fit.</h2>
          </div>
          <Link to="/shop" className="text-sky-700 font-semibold inline-flex items-center gap-1">View everything <Icon name="arrow-right" /></Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
          {categories.map(category => {
            const fallback = ctx.products.find(product => product.category === category.slug)?.images?.[0] || '';
            return <Link key={category.slug} to={`/shop?cat=${category.slug}`} className="cat-chip">
            <img src={category.image || fallback} alt={category.name} />
            <div className="lbl"><span>{category.name}</span><Icon name="arrow-up-right" style={{width:18,height:18,color:'#fff'}} /></div>
          </Link>;
          })}
        </div>
      </div>
    </section>

    <ProductSection title="Bestsellers" heading="Loved by everyone." products={best} ctx={ctx} />

    <section className="my-16 lg:my-24">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="grid lg:grid-cols-2 rounded-3xl overflow-hidden bg-gradient-to-br from-sky-100 to-sky-50 border border-sky-200">
          <div className="p-10 lg:p-16 flex flex-col justify-center">
            <span className="section-eyebrow">The Tailoring Edit</span>
            <h3 className="font-serif text-3xl lg:text-5xl mt-4 leading-tight">Trousers,<br/>relaxed.</h3>
            <p className="text-slate-600 mt-5 max-w-md leading-relaxed">Suit trousers reworked for the way you actually live: softer fabric, easier waists, and a hand-finished look.</p>
            <div className="mt-7"><Link to="/shop?cat=trousers" className="btn btn-dark">Explore trousers</Link></div>
          </div>
          <div className="aspect-[4/3] lg:aspect-auto">
            <img src="https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=1000&auto=format&fit=crop&q=80" className="w-full h-full object-cover" alt="Tailored trousers" />
          </div>
        </div>
      </div>
    </section>

    <ProductSection title="Just landed" heading="New arrivals." products={news} ctx={ctx} bgClass="bg-white" linkLabel="Shop new" />
    <ProductSection title="Last call" heading="On sale now." products={sale} ctx={ctx} linkLabel="" />

    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {[
          ['leaf','Considered fabrics','European linens, combed cottons and wool blends sourced for daily wear.'],
          ['ruler','Tailored fits','Patterns refined to feel clean, comfortable and easy to move in.'],
          ['package-check','Free returns','14-day no-questions returns with simple support after delivery.'],
          ['message-circle','Real support','A local team that answers questions about size, orders and care.']
        ].map(item => <div key={item[1]}>
          <Icon name={item[0]} style={{width:32,height:32,color:'#0284c7'}} />
          <h4 className="font-serif text-xl mt-4">{item[1]}</h4>
          <p className="text-sm text-slate-500 mt-2 leading-relaxed">{item[2]}</p>
        </div>)}
      </div>
    </section>
  </main>;
}

window.HedonsPages = { ...(window.HedonsPages || {}), Home };
