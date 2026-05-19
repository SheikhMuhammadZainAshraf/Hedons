// // hedons — mock data (categories, products, banners)
// // Images sourced from Unsplash (free CDN). Prices in PKR.

// // Category metadata powers nav links, home category cards, and shop filters.
// const CATEGORIES = [
//   { slug:'shirts',         name:'Casual Shirts',  tagline:'Easy linens & poplins',     image:'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&auto=format&fit=crop&q=80' },
//   { slug:'formal-shirts',  name:'Formal Shirts',  tagline:'Boardroom precision',       image:'https://images.unsplash.com/photo-1564859228273-274232fdb516?w=800&auto=format&fit=crop&q=80' },
//   { slug:'t-shirts',       name:'T-Shirts',       tagline:'Soft-touch cottons',        image:'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&auto=format&fit=crop&q=80' },
//   { slug:'pants',          name:'Pants',          tagline:'Denim, chinos, joggers',    image:'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&auto=format&fit=crop&q=80' },
//   { slug:'trousers',       name:'Trousers',       tagline:'Tailored & relaxed fits',   image:'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=800&auto=format&fit=crop&q=80' },
//   { slug:'accessories',    name:'Accessories',    tagline:'Belts, watches, more',      image:'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=800&auto=format&fit=crop&q=80' }
// ];

// // Build normalized Unsplash image URLs for product mock data.
// const _img = (id, w=800) => `https://images.unsplash.com/photo-${id}?w=${w}&auto=format&fit=crop&q=80`;

// // Product catalog used by listing, detail, cart, checkout, and account pages.
// const PRODUCTS = [
//   // -------- CASUAL SHIRTS --------
//   { id:'sh-001', name:'Powder Sky Linen Shirt', category:'shirts', price:4290, originalPrice:5500,
//     images:[_img('1602810318383-e386cc2a3ccf'),_img('1620012253295-c15cc3e65df4'),_img('1596755094514-f87e34085b2c')],
//     colors:[{name:'Sky',hex:'#7dd3fc'},{name:'White',hex:'#ffffff'},{name:'Sand',hex:'#d6c2a8'}],
//     sizes:['S','M','L','XL'], rating:4.7, reviews:148, stock:24, isNew:true,
//     description:'Breathable European linen with mother-of-pearl buttons. Cut for an easy, modern silhouette — feels light, looks tailored.',
//     features:['100% European Linen','Mother-of-pearl buttons','Regular fit','Machine wash cold'] },

//   { id:'sh-002', name:'Marine Stripe Oxford', category:'shirts', price:3890, originalPrice:4690,
//     images:[_img('1620012253295-c15cc3e65df4'),_img('1602810318383-e386cc2a3ccf')],
//     colors:[{name:'Marine',hex:'#0369a1'},{name:'White',hex:'#ffffff'}],
//     sizes:['S','M','L','XL','XXL'], rating:4.5, reviews:96, stock:18, isBestseller:true,
//     description:'Classic oxford weave in a relaxed striped pattern. Soft enough for the weekend, smart enough for the office.',
//     features:['Premium cotton oxford','Button-down collar','Slim regular fit','Iron on reverse'] },

//   { id:'sh-003', name:'Cloudwash Denim Shirt', category:'shirts', price:5290, originalPrice:5290,
//     images:[_img('1596755094514-f87e34085b2c'),_img('1564584217132-2271feaeb3c5')],
//     colors:[{name:'Light Indigo',hex:'#4b6c8a'},{name:'Stone',hex:'#9aa6b2'}],
//     sizes:['M','L','XL'], rating:4.6, reviews:71, stock:12, isNew:true,
//     description:'A featherweight denim shirt washed for an instantly worn-in feel. Pearl-snap buttons add a quiet bit of character.',
//     features:['Lightweight denim, 6 oz','Pearl-snap buttons','Two chest pockets','Cold wash, hang dry'] },

//   { id:'sh-004', name:'Cabana Floral Camp Shirt', category:'shirts', price:3590, originalPrice:4290,
//     images:[_img('1564584217132-2271feaeb3c5'),_img('1602810318383-e386cc2a3ccf')],
//     colors:[{name:'Aqua Bloom',hex:'#67e8f9'},{name:'Cream',hex:'#fff5e1'}],
//     sizes:['S','M','L','XL'], rating:4.4, reviews:54, stock:20, isSale:true,
//     description:'Vacation-ready camp collar with a hand-painted floral print. Boxy cut sits beautifully untucked.',
//     features:['Soft viscose blend','Camp collar','Boxy fit','Spot clean recommended'] },

//   { id:'sh-005', name:'Ash Grey Flannel', category:'shirts', price:4490, originalPrice:4490,
//     images:[_img('1626497764746-6dc36546b388'),_img('1620012253295-c15cc3e65df4')],
//     colors:[{name:'Ash',hex:'#94a3b8'},{name:'Charcoal',hex:'#334155'}],
//     sizes:['M','L','XL','XXL'], rating:4.5, reviews:88, stock:15,
//     description:'Brushed flannel with a quiet check. Layers cleanly under outerwear or wears solo as a shirt-jacket.',
//     features:['Brushed cotton flannel','Slightly heavier weight','Two flap pockets','Machine wash warm'] },

//   // -------- FORMAL SHIRTS --------
//   { id:'fs-001', name:'Pearl White Twill Formal', category:'formal-shirts', price:4990, originalPrice:6290,
//     images:[_img('1564859228273-274232fdb516'),_img('1626497764746-6dc36546b388')],
//     colors:[{name:'White',hex:'#ffffff'},{name:'Sky',hex:'#bae6fd'}],
//     sizes:['S','M','L','XL','XXL'], rating:4.8, reviews:212, stock:28, isBestseller:true,
//     description:'Two-ply twill with a smooth, lustrous finish. Cutaway collar tailored for a tie or open neck.',
//     features:['Two-ply Egyptian cotton','Cutaway collar','Slim fit','French cuffs optional'] },

//   { id:'fs-002', name:'Glacier Blue Poplin', category:'formal-shirts', price:4690, originalPrice:5390,
//     images:[_img('1571945153237-4929e783af4a'),_img('1564859228273-274232fdb516')],
//     colors:[{name:'Glacier',hex:'#bae6fd'},{name:'White',hex:'#ffffff'}],
//     sizes:['S','M','L','XL'], rating:4.7, reviews:144, stock:22, isNew:true,
//     description:'Crisp poplin in a calming icy blue. A modern classic that pairs with everything from chinos to navy suits.',
//     features:['100% combed cotton','Spread collar','Tailored fit','Wrinkle-resistant'] },

//   { id:'fs-003', name:'Charcoal Pinstripe Shirt', category:'formal-shirts', price:5290, originalPrice:5290,
//     images:[_img('1598033129183-c4f50c736f10'),_img('1571945153237-4929e783af4a')],
//     colors:[{name:'Charcoal',hex:'#334155'},{name:'Slate',hex:'#475569'}],
//     sizes:['M','L','XL','XXL'], rating:4.6, reviews:97, stock:14,
//     description:'Subtle pinstripe in a refined charcoal — quietly powerful for important rooms.',
//     features:['Premium cotton','Concealed placket','Mitred cuff','Imported fabric'] },

//   { id:'fs-004', name:'Navy Royal Oxford', category:'formal-shirts', price:5590, originalPrice:6290,
//     images:[_img('1620799139507-2a76f79a2f4d'),_img('1564859228273-274232fdb516')],
//     colors:[{name:'Navy',hex:'#0c4a6e'},{name:'Sky',hex:'#7dd3fc'}],
//     sizes:['S','M','L','XL'], rating:4.7, reviews:103, stock:16,
//     description:'Royal Oxford weave gives this navy formal a soft texture and quiet dimension under jacket light.',
//     features:['Royal Oxford cotton','Single-button cuff','Modern slim','Hand-finished collar'] },

//   // -------- T-SHIRTS --------
//   { id:'ts-001', name:'Cloud Cotton Crew Tee', category:'t-shirts', price:1890, originalPrice:2290,
//     images:[_img('1521572163474-6864f9cf17ab'),_img('1583743814966-8936f5b7be1a')],
//     colors:[{name:'White',hex:'#ffffff'},{name:'Sky',hex:'#7dd3fc'},{name:'Black',hex:'#0f172a'},{name:'Sand',hex:'#d6c2a8'}],
//     sizes:['XS','S','M','L','XL','XXL'], rating:4.6, reviews:402, stock:60, isBestseller:true,
//     description:'Our signature cloud-soft jersey, cut for a clean modern fit. The everyday tee you will reach for first.',
//     features:['220 GSM combed cotton','Pre-shrunk','Side-seamed','Machine wash cold'] },

//   { id:'ts-002', name:'Heritage Logo Tee — Sky', category:'t-shirts', price:2190, originalPrice:2190,
//     images:[_img('1583743814966-8936f5b7be1a'),_img('1581655353564-df123a1eb820')],
//     colors:[{name:'Sky',hex:'#7dd3fc'},{name:'White',hex:'#ffffff'}],
//     sizes:['S','M','L','XL'], rating:4.5, reviews:188, stock:35, isNew:true,
//     description:'Heavyweight tee with a tonal Hedons heritage print on the chest. Built to last, washed to feel lived-in.',
//     features:['260 GSM heavyweight cotton','Tonal screen print','Boxy regular fit','Cold wash'] },

//   { id:'ts-003', name:'Striped Breton Tee', category:'t-shirts', price:2390, originalPrice:2890,
//     images:[_img('1622445275576-721325763afe'),_img('1521572163474-6864f9cf17ab')],
//     colors:[{name:'Marine/White',hex:'#0c4a6e'},{name:'Sky/White',hex:'#7dd3fc'}],
//     sizes:['S','M','L','XL'], rating:4.4, reviews:121, stock:24, isSale:true,
//     description:'A classic Breton stripe in soft, structured cotton. Pairs effortlessly with chinos or denim.',
//     features:['Mid-weight cotton','Yarn-dyed stripes','Crew neck','Made for layering'] },

//   { id:'ts-004', name:'Pocket Tee — Stone', category:'t-shirts', price:1990, originalPrice:1990,
//     images:[_img('1503342217505-b0a15ec3261c'),_img('1521572163474-6864f9cf17ab')],
//     colors:[{name:'Stone',hex:'#9aa6b2'},{name:'White',hex:'#ffffff'},{name:'Olive',hex:'#65724a'}],
//     sizes:['S','M','L','XL','XXL'], rating:4.5, reviews:96, stock:30,
//     description:'A relaxed pocket tee in soft slub cotton — minimal, versatile, made for warm afternoons.',
//     features:['Slub cotton jersey','Chest pocket','Relaxed fit','Soft-touch finish'] },

//   { id:'ts-005', name:'V-Neck Essentials Tee', category:'t-shirts', price:1690, originalPrice:1990,
//     images:[_img('1576566588028-4147f3842f27'),_img('1521572163474-6864f9cf17ab')],
//     colors:[{name:'White',hex:'#ffffff'},{name:'Black',hex:'#0f172a'}],
//     sizes:['S','M','L','XL'], rating:4.3, reviews:74, stock:22, isSale:true,
//     description:'A clean V-neck in our cloud cotton. The essential layering piece, refined.',
//     features:['220 GSM combed cotton','Tagless neck','Modern fit','Pack of 1'] },

//   // -------- PANTS --------
//   { id:'pn-001', name:'Cape Slim Fit Jeans', category:'pants', price:5990, originalPrice:6990,
//     images:[_img('1542272604-787c3835535d'),_img('1604176354204-9268737828e4')],
//     colors:[{name:'Indigo',hex:'#1e3a5f'},{name:'Black',hex:'#0f172a'}],
//     sizes:['28','30','32','34','36','38'], rating:4.6, reviews:201, stock:32, isBestseller:true,
//     description:'Our best-selling slim jean in a deep, even indigo. Cut to move with you — never restrictive.',
//     features:['98% cotton, 2% elastane','Slim through leg','Five-pocket styling','Wash cold, inside-out'] },

//   { id:'pn-002', name:'Coastal Stretch Chinos', category:'pants', price:4790, originalPrice:5290,
//     images:[_img('1473966968600-fa801b869a1a'),_img('1542272604-787c3835535d')],
//     colors:[{name:'Stone',hex:'#cbb78f'},{name:'Sky',hex:'#bae6fd'},{name:'Navy',hex:'#0c4a6e'}],
//     sizes:['28','30','32','34','36'], rating:4.5, reviews:132, stock:26,
//     description:'A go-anywhere chino with the perfect amount of stretch. Wear them five days a week — they hold up.',
//     features:['Stretch twill','Slim straight fit','Hidden coin pocket','Machine wash warm'] },

//   { id:'pn-003', name:'Easy Linen Trouser-Pant', category:'pants', price:4290, originalPrice:5190,
//     images:[_img('1604176354204-9268737828e4'),_img('1473966968600-fa801b869a1a')],
//     colors:[{name:'Sand',hex:'#d6c2a8'},{name:'Cream',hex:'#fff5e1'}],
//     sizes:['S','M','L','XL'], rating:4.4, reviews:62, stock:14, isNew:true, isSale:true,
//     description:'Drawstring linen pants for hot days and easy travel. Looks better the more you wear it.',
//     features:['100% linen','Elastic & drawstring waist','Side pockets','Dry clean recommended'] },

//   { id:'pn-004', name:'Tech Jogger — Heather', category:'pants', price:3990, originalPrice:3990,
//     images:[_img('1551803091-e20673f15770'),_img('1517445312882-bc9910d016b7')],
//     colors:[{name:'Heather Grey',hex:'#a8b2bd'},{name:'Black',hex:'#0f172a'}],
//     sizes:['S','M','L','XL','XXL'], rating:4.6, reviews:158, stock:34, isNew:true,
//     description:'Tapered tech-jersey jogger with hidden zip pockets. Works for the gym, the airport, or the couch.',
//     features:['Recycled polyester blend','Hidden zip pockets','Tapered fit','Quick-drying'] },

//   { id:'pn-005', name:'Vintage Wash Dad Jeans', category:'pants', price:5490, originalPrice:6190,
//     images:[_img('1517445312882-bc9910d016b7'),_img('1542272604-787c3835535d')],
//     colors:[{name:'Vintage Indigo',hex:'#3a5071'}],
//     sizes:['30','32','34','36','38'], rating:4.5, reviews:89, stock:18,
//     description:'Roomy through the thigh with a slight taper. Built around a vintage hand-finished wash.',
//     features:['100% cotton denim, 12 oz','Hand-finished wash','Relaxed fit','Reinforced stitching'] },

//   // -------- TROUSERS --------
//   { id:'tr-001', name:'Aldgate Wool Suit Trouser', category:'trousers', price:7990, originalPrice:9290,
//     images:[_img('1593030761757-71fae45fa0e7'),_img('1517438476312-10d79c077509')],
//     colors:[{name:'Charcoal',hex:'#334155'},{name:'Navy',hex:'#0c4a6e'}],
//     sizes:['28','30','32','34','36'], rating:4.7, reviews:78, stock:14, isBestseller:true,
//     description:'Wool suiting trouser with a flat front and a tailored taper. A weekday staple, refined.',
//     features:['Italian super 100s wool','Half-canvas construction','Flat front','Dry clean only'] },

//   { id:'tr-002', name:'Pleated Riviera Trouser', category:'trousers', price:6290, originalPrice:6290,
//     images:[_img('1594938298603-c8148c4dae35'),_img('1593030761757-71fae45fa0e7')],
//     colors:[{name:'Cream',hex:'#fff5e1'},{name:'Sky',hex:'#bae6fd'}],
//     sizes:['30','32','34','36'], rating:4.4, reviews:46, stock:10, isNew:true,
//     description:'A single-pleat trouser with a soft drape. Designed to be worn relaxed, not loose.',
//     features:['Wool-cotton blend','Single forward pleat','Side adjusters','Made in PK'] },

//   { id:'tr-003', name:'Performance Travel Trouser', category:'trousers', price:5790, originalPrice:6490,
//     images:[_img('1624378439575-d8705ad7ae80'),_img('1517438476312-10d79c077509')],
//     colors:[{name:'Black',hex:'#0f172a'},{name:'Stone',hex:'#cbb78f'},{name:'Navy',hex:'#0c4a6e'}],
//     sizes:['S','M','L','XL'], rating:4.6, reviews:112, stock:22,
//     description:'Wrinkle-resistant tech weave that looks dressy but performs like activewear.',
//     features:['4-way stretch','Water-repellent finish','Machine washable','Hidden zip pocket'] },

//   { id:'tr-004', name:'Linen-Cotton Drawstring', category:'trousers', price:4690, originalPrice:5290,
//     images:[_img('1551854838-212c9a5e8e72'),_img('1593030761757-71fae45fa0e7')],
//     colors:[{name:'Sand',hex:'#d6c2a8'},{name:'Sky',hex:'#bae6fd'}],
//     sizes:['S','M','L','XL'], rating:4.3, reviews:39, stock:16, isSale:true,
//     description:'A relaxed pull-on trouser in linen-cotton. The unstructured weekend pant.',
//     features:['Linen-cotton blend','Drawstring waist','Side pockets','Cold wash'] },

//   // -------- ACCESSORIES --------
//   { id:'ac-001', name:'Calfskin Belt — Cognac', category:'accessories', price:3290, originalPrice:3890,
//     images:[_img('1611652022419-a9419f74343d')],
//     colors:[{name:'Cognac',hex:'#965f3a'},{name:'Black',hex:'#0f172a'}],
//     sizes:['30','32','34','36','38'], rating:4.7, reviews:98, stock:30, isBestseller:true,
//     description:'A solid Italian calfskin belt with a brushed brass buckle — wear it for years.',
//     features:['Italian calf leather','Brushed brass buckle','35mm width','Hand-finished edges'] },

//   { id:'ac-002', name:'Skyline Automatic Watch', category:'accessories', price:18900, originalPrice:21900,
//     images:[_img('1622434641406-a158123450f9'),_img('1547949003-9792a18a2601')],
//     colors:[{name:'Sky Blue',hex:'#7dd3fc'},{name:'Silver',hex:'#cbd5e1'}],
//     sizes:['One Size'], rating:4.8, reviews:64, stock:9, isNew:true,
//     description:'Automatic movement, sapphire crystal, and a sky-blue sunburst dial. Quiet luxury for every day.',
//     features:['Automatic movement','Sapphire crystal','40mm case','5 ATM water resistant'] },

//   { id:'ac-003', name:'Bifold Wallet — Slate', category:'accessories', price:2490, originalPrice:2990,
//     images:[_img('1547949003-9792a18a2601'),_img('1611652022419-a9419f74343d')],
//     colors:[{name:'Slate',hex:'#475569'},{name:'Black',hex:'#0f172a'}],
//     sizes:['One Size'], rating:4.5, reviews:73, stock:42,
//     description:'A slim bifold in soft milled leather with six card slots and a clean interior.',
//     features:['Milled leather','RFID-blocking','Six card slots','Cash compartment'] },

//   { id:'ac-004', name:'Weekend Duffle — Sky', category:'accessories', price:8290, originalPrice:9990,
//     images:[_img('1553062407-98eeb64c6a62')],
//     colors:[{name:'Sky',hex:'#7dd3fc'},{name:'Stone',hex:'#9aa6b2'}],
//     sizes:['One Size'], rating:4.6, reviews:38, stock:12, isSale:true,
//     description:'A 40L duffle for weekends away — coated canvas with leather handles and a removable strap.',
//     features:['Coated canvas','Leather handles','40L capacity','Cabin-friendly'] },

//   { id:'ac-005', name:'Aviator Sunglasses — Crystal', category:'accessories', price:3590, originalPrice:3590,
//     images:[_img('1556905055-8f358a7a47b2')],
//     colors:[{name:'Crystal Blue',hex:'#bae6fd'},{name:'Gunmetal',hex:'#475569'}],
//     sizes:['One Size'], rating:4.4, reviews:52, stock:18, isNew:true,
//     description:'Lightweight metal aviators with polarised lenses and a crystal-blue tint.',
//     features:['Polarised lenses','UV400 protection','Spring hinges','Soft case included'] },

//   { id:'ac-006', name:'Eau de Parfum — Atlas', category:'accessories', price:4990, originalPrice:4990,
//     images:[_img('1526170375885-4d8ecf77b99f')],
//     colors:[{name:'50ml',hex:'#bae6fd'}],
//     sizes:['50ml','100ml'], rating:4.5, reviews:81, stock:24,
//     description:'Bergamot and sea salt opens to a dry cedarwood base. Quietly distinctive.',
//     features:['Top: Bergamot, Sea Salt','Heart: Lavender','Base: Cedarwood, Vetiver','Vegan & cruelty-free'] }
// ];

// // Home hero/banner content.
// const HERO_SLIDES = [
//   { eyebrow:'New Season — Spring 2026',
//     title:'Cut clean.\nWear easy.',
//     body:'A wardrobe that breathes. Linens, soft cottons and a quiet line of sky-tone tailoring.',
//     cta:{label:'Shop the edit', href:'shop.html'},
//     image:'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=1400&auto=format&fit=crop&q=80' },
//   { eyebrow:'Just Landed',
//     title:'Tailoring,\nrelaxed.',
//     body:'Suit trousers reworked for the way you actually live — softer shoulders, easier waists.',
//     cta:{label:'See Trousers', href:'shop.html?cat=trousers'},
//     image:'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=1400&auto=format&fit=crop&q=80' }
// ];

// // Shared review snippets shown on product detail pages.
// const REVIEWS = [
//   { name:'Hassan A.', rating:5, title:'Best linen shirt I own', body:'Fit is spot on, fabric breathes well in Karachi summer. Will buy again.', date:'2 weeks ago', verified:true },
//   { name:'Ibrahim K.', rating:5, title:'Crisp and clean', body:'Formal shirts hold their shape after a full day. Worth the price.', date:'1 month ago', verified:true },
//   { name:'Daniyal R.', rating:4, title:'Solid quality', body:'Stitching is great, sizing runs slightly slim. Order one up if between sizes.', date:'1 month ago', verified:true },
//   { name:'Zain M.',    rating:5, title:'My new go-to',     body:'Bought three colours of the cloud cotton tee. Only thing I wear now.', date:'3 weeks ago', verified:false }
// ];

// // Expose mock data to every page script.
// window.HEDONS_DATA = { CATEGORIES, PRODUCTS, HERO_SLIDES, REVIEWS };
