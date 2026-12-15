'use client';
import {useEffect,useMemo,useState,FormEvent} from 'react';
import Link from 'next/link';
import {usePathname,useRouter,useSearchParams} from 'next/navigation';
import {Heart,ShoppingCart,Trash2,Minus,Plus,ArrowLeft,Star,CheckCircle2,LockKeyhole,Search,Package,ShieldCheck,Share2,Zap,Truck,RotateCcw,Headset} from 'lucide-react';
import toast from 'react-hot-toast';
import {useStore} from './StoreContext';
import {request,getProduct,getProducts,getCategories,getBrands,Product,Category,Brand,Cart} from '@/lib/api';
import ProfilePage from './ProfilePage';
import PasswordRecovery from './PasswordRecovery';
import ProductCard from './ProductCard';
import ProductsGrid from './ProductsGrid';

// ============================================================
// SHARED UI + DATA HOOKS
// ============================================================
const heading=(title:string,subtitle:string)=><section className="bg-[linear-gradient(100deg,#0bae58,#28ce70)] py-8 text-white"><div className="wrap"><h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{title}</h1><p className="mt-2 text-xs text-white/90">{subtitle}</p></div></section>;

function useFetch<T>(url:string){
 const [data,setData]=useState<T|null>(null),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 useEffect(()=>{
  let alive=true;
  setLoading(true);
  request<{data:T}>(url).then(r=>{if(alive)setData(r.data)}).catch(e=>{if(alive)setError(e.message)}).finally(()=>{if(alive)setLoading(false)});
  return()=>{alive=false}
 },[url]);
 return{data,error,loading}
}

// ============================================================
// PAGE: PRODUCT CATALOG / SEARCH RESULTS
// ============================================================
function Catalog(){
 const router=useRouter(),params=useSearchParams();
 const [q,setQ]=useState(params.get('q')||'');
 const [categories,setCategories]=useState<Category[]>([]),[brands,setBrands]=useState<Brand[]>([]);
 const [category,setCategory]=useState(params.get('category')||''),[brand,setBrand]=useState(params.get('brand')||'');
 const urlFilters=params.toString();

 useEffect(()=>{setQ(params.get('q')||'');setCategory(params.get('category')||'');setBrand(params.get('brand')||'')},[urlFilters]);

 useEffect(()=>{
  getCategories().then(r=>setCategories(r.data)).catch(()=>{});
  getBrands().then(r=>setBrands(r.data)).catch(()=>{})
 },[]);

 function applyFilters(next:{q?:string,category?:string,brand?:string}){
  const selected={q,category,brand,...next};
  setQ(selected.q);setCategory(selected.category);setBrand(selected.brand);
  const url=new URLSearchParams();
  if(selected.q.trim())url.set('q',selected.q.trim());
  if(selected.category)url.set('category',selected.category);
  if(selected.brand)url.set('brand',selected.brand);
  router.replace('/products'+(url.size?'?'+url.toString():''),{scroll:false});
 }

 const clear=()=>applyFilters({q:'',category:'',brand:''});

 return <>
  <div className="wrap pt-7 text-xs text-slate-500"><Link href="/">Home</Link> / Search Results</div>
  <section className="wrap py-8">
   <label className="catalog-search mb-7 flex max-w-xl items-center gap-3 rounded-lg border border-slate-200 bg-white px-4">
    <Search size={19} className="text-slate-400"/>
    <input className="min-w-0 w-full bg-transparent py-3 outline-none focus:outline-none focus:ring-0" placeholder="Search for products..." value={q} onChange={e=>applyFilters({q:e.target.value})}/>
   </label>

   <div className="grid items-start gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
    <aside className="panel space-y-7 p-5">
     <div>
      <h2 className="mb-3 text-sm font-bold">Categories</h2>
      <div className="filter-scroll grid max-h-48 gap-2 overflow-y-auto pr-2">
       {categories.map(c=><label key={c._id} className="flex min-w-0 cursor-pointer items-center gap-3 pl-1 text-xs text-slate-600">
        <input type="checkbox" checked={category===c._id} onChange={()=>applyFilters({category:category===c._id?'':c._id,brand:''})} className="h-4 w-4 shrink-0 accent-green-600"/>
        {c.name}
       </label>)}
      </div>
     </div>

     <div>
      <h2 className="mb-3 text-sm font-bold">Price Range</h2>
      <p className="text-xs text-slate-500">Prices are shown in EGP</p>
     </div>

     <div>
      <h2 className="mb-3 text-sm font-bold">Brands</h2>
      <div className="filter-scroll grid max-h-56 gap-2 overflow-y-auto pr-2">
       {brands.map(b=><label key={b._id} className="flex min-w-0 cursor-pointer items-center gap-3 pl-1 text-xs text-slate-600">
        <input type="checkbox" checked={brand===b._id} onChange={()=>applyFilters({brand:brand===b._id?'':b._id})} className="h-4 w-4 shrink-0 accent-green-600"/>
        {b.name}
       </label>)}
      </div>
     </div>

     {(brand||category||q)&&<button className="btn btn-outline w-full" onClick={clear}>Clear filters</button>}
    </aside>

    <div className="min-w-0">
     <div className="mb-5 flex items-center justify-between gap-3">
      <h1 className="font-bold">All Products</h1>
      <span className="text-xs text-slate-500">Browse fresh finds</span>
     </div>
     <ProductsGrid search={q} category={category} brand={brand} onClearFilters={clear}/>
    </div>
   </div>
  </section>
 </>
}

// ============================================================
// PAGE: CATEGORIES + BRANDS
// ============================================================
function Collections({kind,selected}:{kind:'brands'|'categories',selected?:string}){
 const {data,error,loading}=useFetch<(Brand|Category)[]>('/'+kind+(selected?'/'+encodeURIComponent(selected):''));
 const list=Array.isArray(data)?data:[];
 const selectedObj=selected&&!Array.isArray(data)?data as unknown as (Brand|Category):null;

 return <>
  {kind==='brands'?
   <section className="bg-gradient-to-r from-violet-700 to-purple-400 py-12 text-white">
    <div className="wrap">
     <p className="mb-2 text-xs">Home / Brands</p>
     <h1 className="text-3xl font-extrabold">Top Brands</h1>
     <p className="text-sm">Shop from your favorite brands</p>
    </div>
   </section>
   :heading('All Categories','Explore our categories')}

  <div className="wrap py-12">
   {loading?<div className="skeleton h-72"/>:
   error?<p role="alert" className="text-red-500">{error}</p>:
   selectedObj?
   <>
    <div className="mb-8 flex items-center gap-5">
     <img className="h-24 w-24 rounded-xl object-cover" src={selectedObj.image} alt={selectedObj.name}/>
     <h2 className="section-title">{selectedObj.name}</h2>
    </div>
    <Link href={'/products?'+(kind==='brands'?'brand':'category')+'='+selectedObj._id} className="btn">Browse products →</Link>
   </>:
   <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
    {list.map(x=><Link key={x._id} href={'/'+kind+'/'+x._id} className="panel overflow-hidden p-3 text-center transition hover:shadow-xl">
     <img loading="lazy" className="mx-auto h-32 w-full object-contain" src={x.image} alt={x.name}/>
     <h3 className="py-4 font-bold">{x.name}</h3>
    </Link>)}
   </div>}
  </div>
 </>
}

// ============================================================
// PAGE: PRODUCT DETAILS
// ============================================================
function Details({ id }: { id: string }) {
 const router = useRouter();
 const { data: p, error, loading } = useFetch<Product>('/products/' + id);
 const [image, setImage] = useState('');
 const [quantity, setQuantity] = useState(1);
 const [activeTab, setActiveTab] = useState('details');
 const { addCart, toggleWish, wishlist, token, busy } = useStore();

 const price = p?.priceAfterDiscount || p?.price || 0;
 const totalPrice = price * quantity;
 const outOfStock = p?.quantity === 0;

 useEffect(() => {
  setImage(p?.imageCover || '');
  setQuantity(1);
 }, [p]);

 async function handleBuyNow() {
  if (!token) {
   toast.error('Please sign in first');
   router.push('/login');
   return;
  }
  if (outOfStock || !p) return;
  await addCart(p._id);
  router.push('/cart');
 }

 async function handleShare() {
  try {
   if (navigator.share) {
    await navigator.share({ title: p?.title, url: window.location.href });
   } else {
    await navigator.clipboard.writeText(window.location.href);
    toast.success('Product link copied!');
   }
  } catch (e: any) {
   if (e?.name !== 'AbortError') toast.error('Could not share this product');
  }
 }

 const tabs = [
  { id: 'details', label: 'Product Details', icon: Package },
  { id: 'reviews', label: `Reviews (${p?.ratingsQuantity || 0})`, icon: Star },
  { id: 'shipping', label: 'Shipping & Returns', icon: Truck },
 ];

 return (
  <div className="bg-white">
   <div className="wrap pb-4 pt-6">
    <nav className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
     <Link href="/" className="hover:text-green-600">Home</Link>
     <span>/</span>
     <Link href="/products" className="hover:text-green-600">Shop</Link>
     <span>/</span>
     {p?.category?.name && <><span>{p.category.name}</span><span>/</span></>}
     <span className="font-semibold text-slate-700">{p?.title || 'Product'}</span>
    </nav>
   </div>

   <section className="wrap pb-10">
    {loading ? (
     <div className="skeleton h-[500px] rounded-2xl" />
    ) : error ? (
     <div role="alert" className="py-20 text-center text-red-500">{error}</div>
    ) : p ? (
     <>
      <div className="grid min-w-0 items-start gap-8 lg:grid-cols-2 lg:gap-12">

       {/* Product gallery */}
       <div className="min-w-0">
        <div className="relative flex min-h-[320px] items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-[#f8faf8] p-5 sm:min-h-[450px] sm:p-8">
         {p.priceAfterDiscount && p.priceAfterDiscount < p.price && (
          <span className="absolute left-5 top-5 z-10 rounded-md bg-red-500 px-3 py-1.5 text-xs font-bold text-white">
           -{Math.round((1 - p.priceAfterDiscount / p.price) * 100)}%
          </span>
         )}
         <img
          src={image || p.imageCover}
          alt={p.title}
          onError={e => { e.currentTarget.src = '/product-placeholder.svg'; }}
          className="h-[300px] w-full object-contain transition duration-500 hover:scale-105 sm:h-[400px]"
         />
        </div>

        <div className="mt-4 flex max-w-full gap-3 overflow-x-auto pb-3 [scrollbar-width:thin]">
         {(p.images?.length ? p.images : [p.imageCover]).map((im, i) => (
          <button
           type="button"
           onClick={() => setImage(im)}
           key={`${im}-${i}`}
           aria-label={`View product image ${i + 1}`}
           aria-pressed={image === im}
           className={`h-20 w-20 shrink-0 rounded-xl border-2 bg-white p-2 transition hover:border-green-500 sm:h-24 sm:w-24 ${image === im ? 'border-green-600 shadow-sm' : 'border-slate-200'}`}
          >
           <img src={im} alt={`${p.title} view ${i + 1}`} className="h-full w-full object-contain" />
          </button>
         ))}
        </div>
       </div>

       {/* Product information */}
       <div className="min-w-0 pt-1">
        <div className="mb-3 flex flex-wrap items-center gap-3">
         <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
          {p.category?.name || 'FreshCart Product'}
         </span>
         <span className={`flex items-center gap-1.5 text-xs font-semibold ${outOfStock ? 'text-red-500' : 'text-green-600'}`}>
          <span className={`h-2 w-2 rounded-full ${outOfStock ? 'bg-red-500' : 'bg-green-500'}`} />
          {outOfStock ? 'Out of Stock' : 'In Stock'}
         </span>
        </div>

        <h1 className="text-2xl font-extrabold leading-tight text-[#172b23] sm:text-3xl">{p.title}</h1>

        <div className="mt-4 flex flex-wrap items-center gap-2">
         <div className="flex items-center gap-1 text-amber-400">
          <Star size={17} fill="currentColor" />
          <span className="font-bold text-slate-800">{p.ratingsAverage || '0'}</span>
         </div>
         <span className="text-sm text-slate-400">({p.ratingsQuantity || 0} reviews)</span>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
         <span className="text-3xl font-extrabold text-[#159b4b]">{price.toLocaleString()} EGP</span>
         {p.priceAfterDiscount && p.priceAfterDiscount < p.price && (
          <span className="text-lg text-slate-400 line-through">{p.price.toLocaleString()} EGP</span>
         )}
        </div>

        <p className="mt-5 text-sm leading-7 text-[#78867e]">{p.description}</p>

        {p.brand?.name && (
         <div className="mt-5 text-sm text-slate-500">
          Brand: <span className="ml-2 font-bold text-slate-800">{p.brand.name}</span>
         </div>
        )}

        {/* Quantity selector */}
        <div className="mt-7">
         <div className="mb-3 flex items-center justify-between gap-3">
          <span className="text-sm font-bold text-slate-700">Quantity</span>
          <span className="text-xs text-slate-400">
           {p.quantity !== undefined ? `${p.quantity} available` : 'Availability confirmed'}
          </span>
         </div>
         <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-11 items-center overflow-hidden rounded-lg border border-slate-200">
           <button type="button" disabled={quantity <= 1} onClick={() => setQuantity(v => Math.max(1, v - 1))} aria-label="Decrease quantity" className="grid h-11 w-11 place-items-center text-slate-600 transition hover:bg-green-50 disabled:opacity-30">
            <Minus size={16} />
           </button>
           <span className="w-12 text-center text-sm font-bold">{quantity}</span>
           <button type="button" disabled={p.quantity !== undefined && quantity >= p.quantity} onClick={() => setQuantity(v => v + 1)} aria-label="Increase quantity" className="grid h-11 w-11 place-items-center text-slate-600 transition hover:bg-green-50 disabled:opacity-30">
            <Plus size={16} />
           </button>
          </div>
          <span className="text-xs text-slate-400">
           Total: <strong className="ml-2 text-base font-extrabold text-green-700">{totalPrice.toLocaleString()} EGP</strong>
          </span>
         </div>
        </div>

        {/* Purchase actions */}
        <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
         <button type="button" disabled={outOfStock || busy} onClick={() => addCart(p._id)} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#16a34a] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#12823d] disabled:cursor-not-allowed disabled:opacity-50">
          <ShoppingCart size={19} /> {busy ? 'Please wait...' : 'Add to Cart'}
         </button>
         <button type="button" disabled={outOfStock || busy} onClick={handleBuyNow} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#111b2d] px-5 text-sm font-bold text-white transition hover:bg-[#25354e] disabled:opacity-50">
          <Zap size={17} /> Buy Now
         </button>
        </div>

        <div className="mt-3 grid grid-cols-[1fr_50px] gap-2">
         <button type="button" onClick={() => toggleWish(p._id)} className="flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 transition hover:border-green-500 hover:text-green-600">
          <Heart size={17} fill={wishlist.includes(p._id) ? 'currentColor' : 'none'} className={wishlist.includes(p._id) ? 'text-red-500' : ''} />
          {wishlist.includes(p._id) ? 'Added to Wishlist' : 'Add to Wishlist'}
         </button>
         <button type="button" onClick={handleShare} aria-label="Share product" className="grid h-11 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-green-500 hover:text-green-600">
          <Share2 size={18} />
         </button>
        </div>

        {/* Service benefits */}
        <div className="mt-7 grid grid-cols-3 gap-2 border-t border-slate-100 pt-6">
         <div className="flex flex-col items-center gap-2 text-center">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-green-50 text-green-600"><Truck size={19} /></span>
          <b className="text-[11px] text-slate-700 sm:text-xs">Free Delivery</b>
          <span className="text-[10px] text-slate-400">Orders over 500 EGP</span>
         </div>
                  <div className="flex flex-col items-center gap-2 text-center">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-green-50 text-green-600"><RotateCcw size={19} /></span>
          <b className="text-[11px] text-slate-700 sm:text-xs">30 Days Return</b>
          <span className="text-[10px] text-slate-400">Return policy</span>
         </div>
         <div className="flex flex-col items-center gap-2 text-center">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-green-50 text-green-600"><ShieldCheck size={19} /></span>
          <b className="text-[11px] text-slate-700 sm:text-xs">Secure Payment</b>
          <span className="text-[10px] text-slate-400">Protected checkout</span>
         </div>
        </div>
       </div>
      </div>

      {/* Product tabs */}
      <section className="mt-14 border-t border-slate-100 pt-6">
       <div className="flex gap-6 overflow-x-auto border-b border-slate-200">
        {tabs.map(({ id: tabId, label, icon: Icon }) => (
         <button type="button" key={tabId} onClick={() => setActiveTab(tabId)} className={`flex shrink-0 items-center gap-2 border-b-2 px-1 pb-4 text-xs font-bold transition sm:text-sm ${activeTab === tabId ? 'border-green-600 text-green-700' : 'border-transparent text-slate-500 hover:text-green-600'}`}>
          <Icon size={16} /> {label}
         </button>
        ))}
       </div>

       <div className="min-h-[220px] py-7">
        {activeTab === 'details' && (
         <div>
          <h3 className="mb-3 text-base font-extrabold text-slate-800">About this Product</h3>
          <p className="mb-6 text-sm leading-7 text-slate-500">{p.description}</p>
          <div className="grid gap-4 md:grid-cols-2">
           <div className="rounded-xl bg-[#f8faf9] p-5">
            <h4 className="mb-4 text-sm font-bold text-slate-800">Product Information</h4>
            <div className="grid gap-4 text-xs">
             <div className="flex justify-between gap-3"><span className="text-slate-500">Category</span><b className="text-right text-slate-700">{p.category?.name || 'N/A'}</b></div>
             <div className="flex justify-between gap-3"><span className="text-slate-500">Brand</span><b className="text-right text-slate-700">{p.brand?.name || 'N/A'}</b></div>
             <div className="flex justify-between gap-3"><span className="text-slate-500">Product ID</span><b className="break-all text-right text-slate-700">{p._id}</b></div>
             <div className="flex justify-between gap-3"><span className="text-slate-500">Availability</span><b className={outOfStock ? 'text-red-500' : 'text-green-600'}>{outOfStock ? 'Out of Stock' : 'In Stock'}</b></div>
            </div>
           </div>
           <div className="rounded-xl bg-[#f8faf9] p-5">
            <h4 className="mb-4 text-sm font-bold text-slate-800">Product Highlights</h4>
            <div className="grid gap-4 text-xs text-slate-600">
             <div className="flex items-center gap-2"><CheckCircle2 size={16} className="shrink-0 text-green-600" /> Product information available</div>
             <div className="flex items-center gap-2"><CheckCircle2 size={16} className="shrink-0 text-green-600" /> Customer rating available</div>
             <div className="flex items-center gap-2"><CheckCircle2 size={16} className="shrink-0 text-green-600" /> Secure checkout</div>
             <div className="flex items-center gap-2"><CheckCircle2 size={16} className="shrink-0 text-green-600" /> Online product availability</div>
            </div>
           </div>
          </div>
         </div>
        )}

        {activeTab === 'reviews' && (
         <div className="rounded-xl bg-[#f8faf9] p-6 sm:p-8">
          <h3 className="mb-5 text-lg font-extrabold">Customer Reviews</h3>
          <div className="flex flex-wrap items-center gap-5">
           <div>
            <p className="text-4xl font-extrabold text-green-700">{p.ratingsAverage || '0'}</p>
            <div className="mt-2 flex text-amber-400">
             {[1, 2, 3, 4, 5].map(n => <Star key={n} size={16} fill={n <= Math.round(p.ratingsAverage || 0) ? 'currentColor' : 'none'} />)}
            </div>
           </div>
           <div>
            <p className="text-sm font-bold text-slate-700">{p.ratingsQuantity || 0} Customer Reviews</p>
            <p className="mt-1 text-xs text-slate-500">Average customer rating for this product.</p>
           </div>
          </div>
         </div>
        )}

        {activeTab === 'shipping' && (
         <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-[#f8faf9] p-6"><Truck className="mb-3 text-green-600" size={25} /><h3 className="mb-2 font-bold">Free Shipping</h3><p className="text-sm leading-6 text-slate-500">Free shipping on orders over 500 EGP.</p></div>
          <div className="rounded-xl bg-[#f8faf9] p-6"><RotateCcw className="mb-3 text-green-600" size={25} /><h3 className="mb-2 font-bold">Returns & Refunds</h3><p className="text-sm leading-6 text-slate-500">Our store offers a 30-day return policy.</p></div>
          <div className="rounded-xl bg-[#f8faf9] p-6 sm:col-span-2"><ShieldCheck className="mb-3 text-green-600" size={25} /><h3 className="mb-2 font-bold">Secure Checkout</h3><p className="text-sm leading-6 text-slate-500">Your checkout is protected through our payment process.</p></div>
         </div>
        )}
       </div>
      </section>

      {/* Related products */}
      <section className="mt-8 border-t border-slate-100 pt-9">
       <div className="mb-7 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-800 sm:text-xl">
         <span className="h-6 w-1 rounded-full bg-green-600" />
         You May Also <span className="text-green-600">Like</span>
        </h2>
        <Link href="/products" className="text-xs font-bold text-green-600 hover:text-green-800">View All →</Link>
       </div>
       <ProductsGrid featured />
      </section>
     </>
    ) : null}
   </section>
  </div>
 );
}

// ============================================================
// PAGE: WISHLIST
// ============================================================
function Wish(){
 const {token,wishlist,toggleWish,addCart,busy}=useStore();
 const [products,setProducts]=useState<Product[]>([]),[loading,setLoading]=useState(true);

 useEffect(()=>{
  if(!token){
   setProducts([]);
   setLoading(false);
   return;
  }

  let active=true;
  setLoading(true);

  request<{data:Product[]}>('/wishlist',{},token)
   .then(r=>{if(active)setProducts(r.data||[])})
   .catch(e=>{if(active)toast.error(e.message)})
   .finally(()=>{if(active)setLoading(false)});

  return()=>{active=false};
 },[token,wishlist.length]);

 const priceOf=(p:Product)=>Number(p.priceAfterDiscount||p.price||0).toLocaleString('en-EG');
 const isOutOfStock=(p:Product)=>p.quantity===0;

 return <>
  {/* Breadcrumb */}
  <div className="wrap pt-6 text-[11px] leading-5 text-[#849087] sm:pt-7 sm:text-xs">
   <Link href="/" className="transition hover:text-[#159b4b]">Home</Link>
   <span className="mx-2 text-[#c4ccc6]">/</span>
   <span className="font-medium text-[#617067]">Wishlist</span>
  </div>

  <section className="wrap pb-12 pt-4 sm:pb-14 sm:pt-5">
   {/* Page heading */}
   <header className="mb-5 flex flex-wrap items-center gap-3 sm:mb-7">
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#fff0f3] text-[#f04468] sm:h-10 sm:w-10">
     <Heart size={21} strokeWidth={2.1}/>
    </span>
    <h1 className="text-[20px] font-bold leading-tight tracking-[-.45px] text-[#172b23] sm:text-[22px] md:text-2xl">
     My Wishlist
    </h1>
    <span className="text-[12px] font-normal text-[#7b8980] sm:text-sm">
     {products.length} items saved
    </span>
   </header>

   {!token?<AuthGate/>:
    loading?
     <div className="space-y-3">
      <div className="skeleton h-24 rounded-xl"/>
      <div className="skeleton h-24 rounded-xl"/>
      <div className="skeleton h-24 rounded-xl"/>
     </div>
    :!products.length?<Empty title="Your wishlist is empty"/>:
    <>
     {/* Desktop and tablet: Figma table layout */}
     <div className="hidden overflow-x-auto rounded-xl border border-[#edf0ee] bg-white sm:block">
      <table className="w-full min-w-[680px] table-fixed text-left">
       <colgroup>
        <col className="w-[52%]"/>
        <col className="w-[14%]"/>
        <col className="w-[14%]"/>
        <col className="w-[20%]"/>
       </colgroup>
       <thead className="bg-[#f8fafc] text-[12px] font-semibold text-[#526158] lg:text-[13px]">
        <tr>
         <th scope="col" className="px-4 py-4 font-semibold lg:px-5">Product</th>
         <th scope="col" className="px-3 py-4 font-semibold">Price</th>
         <th scope="col" className="px-3 py-4 font-semibold">Status</th>
         <th scope="col" className="px-3 py-4 font-semibold">Actions</th>
        </tr>
       </thead>
       <tbody>
        {products.map(p=><tr key={p._id} className="border-t border-[#edf0ee] transition-colors hover:bg-[#fcfdfc]">
         <td className="px-4 py-3.5 lg:px-5 lg:py-4">
          <div className="flex min-w-0 items-center gap-3">
           <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-[#fafbfa] sm:h-[52px] sm:w-[52px]">
            <img
             src={p.imageCover||'/product-placeholder.svg'}
             alt={p.title}
             onError={e=>{e.currentTarget.src='/product-placeholder.svg'}}
             className="h-full w-full object-contain p-1"
            />
           </div>
           <div className="min-w-0">
            <Link href={'/products/'+p._id} className="block break-words text-[12px] font-semibold leading-[18px] text-[#26352d] transition hover:text-[#159b4b] lg:text-[13px]">
             {p.title}
            </Link>
            <p className="mt-0.5 text-[10px] leading-4 text-[#89958d] lg:text-[11px]">
             {p.category?.name||' '}
            </p>
           </div>
          </div>
         </td>

         <td className="px-3 py-3.5 text-[12px] font-bold leading-5 text-[#172b23] lg:text-[13px]">
          {priceOf(p)} EGP
         </td>

         <td className="px-3 py-3.5">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium leading-4 lg:text-[11px] ${
           isOutOfStock(p)?'bg-[#fff1f0] text-[#df5650]':'bg-[#effaf2] text-[#159b4b]'
          }`}>
           <span className={`h-1.5 w-1.5 rounded-full ${isOutOfStock(p)?'bg-[#e45c55]':'bg-[#20ad5a]'}`}/>
           {isOutOfStock(p)?'Out of Stock':'In Stock'}
          </span>
         </td>

         <td className="px-3 py-3.5">
          <div className="flex items-center gap-1.5 lg:gap-2">
           <button
            type="button"
            disabled={busy||isOutOfStock(p)}
            onClick={()=>addCart(p._id)}
            className="inline-flex h-9 w-[90px] shrink-0 items-center justify-center gap-1 rounded-md bg-[#159b4b] px-2 text-[10px] font-bold text-white transition hover:bg-[#11833f] disabled:cursor-not-allowed disabled:opacity-45 lg:w-[108px] lg:text-[11px]"
           >
            <ShoppingCart size={12}/>
            Add to Cart
           </button>
           <button
            type="button"
            disabled={busy}
            aria-label={'Remove '+p.title+' from wishlist'}
            title="Remove from wishlist"
            onClick={()=>toggleWish(p._id)}
            className="grid h-9 w-8 shrink-0 place-items-center rounded-md border border-[#e7ece8] text-[#89958d] transition hover:border-[#f3b8c0] hover:bg-[#fff5f6] hover:text-[#e34f68] disabled:opacity-40"
           >
            <Trash2 size={14}/>
           </button>
          </div>
         </td>
        </tr>)}
       </tbody>
      </table>
     </div>

     {/* Mobile: stacked product cards, matching the Figma mobile frame */}
     <div className="grid gap-3 sm:hidden">
      {products.map(p=><article key={p._id} className="rounded-xl border border-[#edf0ee] bg-white p-4 shadow-[0_2px_10px_rgba(20,50,30,0.035)]">
       {/* Product image and name */}
       <div className="flex min-w-0 items-start gap-3">
        <div className="grid h-24 w-24 shrink-0 place-items-center rounded-lg bg-[#fafbfa]">
         <img
          src={p.imageCover||'/product-placeholder.svg'}
          alt={p.title}
          onError={e=>{e.currentTarget.src='/product-placeholder.svg'}}
          className="h-full w-full object-contain p-1.5"
         />
        </div>

        <div className="min-w-0 flex-1 pt-0.5">
         <Link href={'/products/'+p._id} className="line-clamp-3 text-[15px] font-semibold leading-[21px] text-[#26352d] hover:text-[#159b4b]">
          {p.title}
         </Link>
         <p className="mt-1 truncate text-[13px] leading-5 text-[#89958d]">
          {p.category?.name||' '}
         </p>
        </div>
       </div>

       {/* Price */}
       <div className="mt-3 flex items-center gap-2 text-[14px] leading-5">
        <span className="text-[#89948d]">Price:</span>
        <span className="font-bold text-[#172b23]">{priceOf(p)} EGP</span>
       </div>

       {/* Availability */}
       <div className="mt-3 flex items-center gap-2 text-[14px] leading-5">
        <span className="text-[#89948d]">Status:</span>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-medium ${
         isOutOfStock(p)?'bg-[#fff1f0] text-[#df5650]':'bg-[#effaf2] text-[#159b4b]'
        }`}>
         <span className={`h-1.5 w-1.5 rounded-full ${isOutOfStock(p)?'bg-[#e45c55]':'bg-[#20ad5a]'}`}/>
         {isOutOfStock(p)?'Out of Stock':'In Stock'}
        </span>
       </div>

       {/* Actions: button fills the available space beside the remove button */}
       <div className="mt-3 grid grid-cols-[minmax(0,1fr)_48px] gap-2.5">
        <button
         type="button"
         disabled={busy||isOutOfStock(p)}
         onClick={()=>addCart(p._id)}
         className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#159b4b] px-3 text-[14px] font-bold text-white transition hover:bg-[#11833f] disabled:cursor-not-allowed disabled:opacity-45"
        >
         <ShoppingCart size={16}/>
         Add to Cart
        </button>
        <button
         type="button"
         disabled={busy}
         aria-label={'Remove '+p.title+' from wishlist'}
         title="Remove from wishlist"
         onClick={()=>toggleWish(p._id)}
         className="grid h-12 w-12 place-items-center rounded-md border border-[#e7ece8] text-[#89958d] transition hover:border-[#f3b8c0] hover:bg-[#fff5f6] hover:text-[#e34f68] disabled:opacity-40"
        >
         <Trash2 size={17}/>
        </button>
       </div>
      </article>)}
     </div>
    </>
   }
  </section>
 </>
}

// ============================================================

// SHARED COMPONENTS: EMPTY STATE + AUTH GATE
// ============================================================
function Empty({title}:{title:string}){
 return <div className="panel mx-auto max-w-xl px-6 py-16 text-center">
  <ShoppingCart className="mx-auto mb-5 text-[#179c46]" size={45}/>
  <h2 className="text-xl font-bold">{title}</h2>
  <p className="my-4 text-sm text-[#849287]">Explore products and find something you love.</p>
  <Link href="/products" className="btn">Continue shopping</Link>
 </div>
}

function AuthGate(){
 return <div className="panel mx-auto max-w-xl p-12 text-center">
  <LockKeyhole className="mx-auto mb-4 text-[#189948]" size={40}/>
  <h2 className="mb-3 text-xl font-bold">Sign in to continue</h2>
  <Link href="/login" className="btn">Sign In</Link>
 </div>
}

const isValidCartProduct=(item:Cart['products'][number])=>Boolean(item.product?._id && /^[0-9a-f]{24}$/i.test(item.product._id));

// ============================================================
// PAGE: SHOPPING CART
// ============================================================

function CartPage() {
  const { token, cart, busy, changeCount, removeCart, clearCart } = useStore();

  const [showPromo, setShowPromo] = useState(false);
  const [promoCode, setPromoCode] = useState('');

  const subtotal = Number(cart?.totalCartPrice || 0);
  const itemCount = cart?.products?.length || 0;
  const freeShipping = subtotal >= 500;

  const money = (value: number) => value.toLocaleString('en-EG');

  return (
    <main className="min-h-screen bg-[#f8fafb] text-[#202c25]">
      <div className="wrap px-4 pb-12 pt-4 sm:px-6">

        {/* Breadcrumb */}
        <nav className="mb-2 flex items-center gap-2 text-[12px] text-[#89948d]">
          <Link href="/" className="transition hover:text-green-600">Home</Link>
          <span>/</span>
          <span className="font-medium text-[#26352d]">Shopping Cart</span>
        </nav>

        {/* Page title */}
        <header className="mb-4 flex items-center gap-2.5">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#159b4b] text-white">
            <ShoppingCart size={18} />
          </div>

          <div>
            <h1 className="text-[22px] font-semibold leading-tight text-[#172b23]">
              Shopping Cart
            </h1>
            <p className="mt-0.5 text-[12px] text-[#87928a]">
              You have <span className="font-semibold text-[#159b4b]">{itemCount} items</span> in your cart
            </p>
          </div>
        </header>

        {!token ? (
          <AuthGate />
        ) : !cart?.products?.length ? (
          <Empty title="Your shopping cart is empty" />
        ) : (
          <div className="grid items-start gap-3.5 lg:grid-cols-[minmax(0,2.05fr)_minmax(230px,1fr)]">

            {/* Product list */}
            <section className="min-w-0 space-y-2">
              {cart.products.map(item => {
                const product = item.product;
                const valid = isValidCartProduct(item);
                const price = Number(item.price || 0);
                const lineTotal = price * item.count;
                const sku = (
                  product as (Product & { sku?: string }) | undefined
                )?.sku;
                const outOfStock = product?.quantity === 0;

                return (
                  <article
                    key={product?._id || item._id}
                    className="grid min-w-0 grid-cols-[58px_minmax(0,1fr)_auto] items-center gap-2.5 rounded-[10px] border border-[#e9eeea] bg-white px-2.5 py-2.5 shadow-[0_2px_8px_rgba(20,50,30,0.03)] transition hover:shadow-sm sm:grid-cols-[64px_minmax(0,1fr)_auto] sm:gap-3"
                  >
                    {/* Product image and stock */}
                    <div className="flex w-[58px] shrink-0 flex-col items-center gap-1 sm:w-[64px]">
                      <div className="grid h-[58px] w-[58px] place-items-center rounded-md bg-[#f7f8f7] sm:h-[64px] sm:w-[64px]">
                        <img
                          src={product?.imageCover || '/product-placeholder.svg'}
                          alt={product?.title || 'Product'}
                          onError={e => {
                            e.currentTarget.src = '/product-placeholder.svg';
                          }}
                          className="h-full w-full object-contain p-1.5"
                        />
                      </div>

                      <span
                        className={`whitespace-nowrap rounded-full px-1.5 py-[2px] text-[9px] font-medium ${
                          outOfStock
                            ? 'bg-red-50 text-red-500'
                            : 'bg-[#e2f8e9] text-[#159b4b]'
                        }`}
                      >
                        {outOfStock ? 'Out of Stock' : '✓ In Stock'}
                      </span>
                    </div>

                    {/* Product information */}
                    <div className="min-w-0 self-center">
                      <Link
                        href={valid ? `/products/${product._id}` : '/products'}
                        className="block truncate text-[14px] font-semibold leading-[19px] text-[#172b23] transition hover:text-[#159b4b] sm:text-[15px]"
                      >
                        {product?.title || 'Product unavailable'}
                      </Link>

                      <div className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px]">
                        {product?.category?.name && (
                          <span className="rounded-full bg-[#eaf8ee] px-1.5 py-0.5 text-[#39915b]">
                            {product.category.name}
                          </span>
                        )}

                        {sku && (
                          <span className="text-[#929b95]">
                            SKU: {sku}
                          </span>
                        )}
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1">
                        <span className="text-[14px] font-semibold text-[#159b4b]">
                          {money(price)} EGP
                        </span>
                        <span className="text-[10px] text-[#a0a9a2]">
                          per unit
                        </span>
                      </div>

                      {/* Quantity controls */}
                      <div className="mt-1.5 flex items-center">
                        <div className="flex h-[26px] items-center overflow-hidden rounded-[5px] border border-[#e7ece8]">
                          <button
                            type="button"
                            disabled={busy || item.count <= 1 || !valid}
                            onClick={() => changeCount(product._id, item.count - 1)}
                            aria-label="Decrease quantity"
                            className="grid h-[26px] w-[25px] place-items-center bg-[#fafbfa] text-[#56645b] transition hover:bg-green-50 disabled:opacity-30"
                          >
                            <Minus size={10} />
                          </button>

                          <span className="w-7 text-center text-[11px] font-medium">
                            {item.count}
                          </span>

                          <button
                            type="button"
                            disabled={
                              busy ||
                              !valid ||
                              (product?.quantity !== undefined &&
                                item.count >= product.quantity)
                            }
                            onClick={() => changeCount(product._id, item.count + 1)}
                            aria-label="Increase quantity"
                            className="grid h-[26px] w-[25px] place-items-center bg-[#159b4b] text-white transition hover:bg-[#107d3c] disabled:opacity-30"
                          >
                            <Plus size={10} />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Line total and remove */}
                    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                      <div className="text-right">
                        <p className="text-[9px] leading-3 text-[#a0a9a2]">
                          Total
                        </p>
                        <p className="whitespace-nowrap text-[14px] font-semibold leading-5 text-[#172b23]">
                          {money(lineTotal)}
                          <span className="ml-0.5 text-[9px] font-normal text-[#929b95]">
                            EGP
                          </span>
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={busy || !valid}
                        onClick={() => removeCart(product._id)}
                        aria-label="Remove product"
                        className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[#fff0f0] text-[#ef5555] transition hover:bg-[#ffe0e0] disabled:opacity-30"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </article>
                );
              })}

              {/* Cart footer actions */}
              <div className="flex items-center justify-between border-t border-[#e9eeea] pt-3">
                <Link
                  href="/products"
                  className="text-[12px] font-medium text-[#159b4b] transition hover:text-green-800"
                >
                  ← Continue Shopping
                </Link>

                <button
                  type="button"
                  disabled={busy}
                  onClick={clearCart}
                  className="flex items-center gap-1 text-[11px] text-[#9ba49d] transition hover:text-red-500 disabled:opacity-40"
                >
                  <Trash2 size={10} />
                  Clear all items
                </button>
              </div>
            </section>

            {/* Order summary */}
            <aside className="min-w-0 overflow-hidden rounded-[10px] border border-[#e8eee9] bg-white shadow-[0_3px_12px_rgba(20,50,30,0.04)]">
              <div className="bg-gradient-to-r from-[#0eaa55] to-[#159b4b] px-4 py-3 text-white">
                <h2 className="flex items-center gap-2 text-[16px] font-semibold">
                  <LockKeyhole size={12} />
                  Order Summary
                </h2>
                <p className="mt-1 text-[11px] text-white/85">
                  {itemCount} items in your cart
                </p>
              </div>

              <div className="space-y-4 p-4">

                {/* Free shipping */}
                <div className="flex items-center gap-3 rounded-lg bg-[#f0faf3] p-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-[#ddf6e6] text-[#159b4b]">
                    <Truck size={17} />
                  </span>

                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-[#168b43]">
                      {freeShipping ? 'Free Shipping!' : 'Free Shipping Available'}
                    </p>
                    <p className="mt-0.5 text-[10px] leading-4 text-[#799080]">
                      {freeShipping
                        ? 'You qualify for free delivery'
                        : `Spend ${money(500 - subtotal)} EGP more for free delivery`}
                    </p>
                  </div>
                </div>

                {/* Subtotal */}
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-[#657169]">Subtotal</span>
                  <span className="font-medium text-[#28352d]">
                    {money(subtotal)} EGP
                  </span>
                </div>

                {/* Shipping */}
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-[#657169]">Shipping</span>
                  <span className="font-medium text-[#159b4b]">
                    {freeShipping ? 'FREE' : 'Calculated at checkout'}
                  </span>
                </div>

                {/* Total */}
                <div className="flex items-center justify-between border-t border-[#e8eee9] pt-3">
                  <span className="text-[14px] font-semibold text-[#172b23]">
                    Total
                  </span>
                  <span className="text-[18px] font-bold text-[#159b4b]">
                    {money(subtotal)}
                    <span className="ml-1 text-[10px] font-normal text-[#849087]">
                      EGP
                    </span>
                  </span>
                </div>

                {/* Promo code */}
                <button
                  type="button"
                  onClick={() => setShowPromo(v => !v)}
                  className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#dfe6e0] text-[11px] font-medium text-[#657169] transition hover:border-green-500 hover:text-green-700"
                >
                  <span>◆</span>
                  Apply Promo Code
                </button>

                {showPromo && (
                  <div className="space-y-2">
                    <input
                      value={promoCode}
                      onChange={e => setPromoCode(e.target.value)}
                      placeholder="Enter promo code"
                      className="h-9 w-full rounded-lg border border-[#dfe6e0] px-3 text-[12px] outline-none transition focus:border-green-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!promoCode.trim()) {
                          toast.error('Please enter a promo code');
                        } else {
                          toast.error('Promo code validation is not connected yet');
                        }
                      }}
                      className="h-9 w-full rounded-lg bg-[#edf8f0] text-[12px] font-semibold text-green-700"
                    >
                      Apply
                    </button>
                  </div>
                )}

                {/* Secure checkout */}
                {cart.products.every(isValidCartProduct) ? (
                  <Link
                    href="/checkout"
                    className="flex h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#16a34a] to-[#12823d] text-[12px] font-semibold text-white shadow-[0_3px_8px_rgba(22,163,74,0.14)] transition hover:brightness-95"
                  >
                    <LockKeyhole size={11} />
                    Secure Checkout
                  </Link>
                ) : (
                  <p className="rounded-lg bg-amber-50 p-3 text-[11px] text-amber-800">
                    Refresh your cart before checkout.
                  </p>
                )}

                {/* Payment benefits */}
                <div className="flex items-center justify-center gap-4 pt-1 text-[10px] text-[#89948d]">
                  <span className="flex items-center gap-1 whitespace-nowrap">
                    <ShieldCheck size={12} className="text-[#159b4b]" />
                    Secure Payment
                  </span>
                  <span className="flex items-center gap-1 whitespace-nowrap">
                    <Zap size={12} className="text-blue-500" />
                    Fast Delivery
                  </span>
                </div>

                {/* Continue shopping */}
                <Link
                  href="/products"
                  className="block pt-1 text-center text-[12px] font-medium text-[#159b4b] transition hover:text-green-800"
                >
                  ← Continue Shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

// ============================================================
// PAGE: CHECKOUT
// ============================================================
function Checkout(){
 const {cart,token,refresh}=useStore();
 const [form,setForm]=useState({details:'',phone:'',city:''}),[loading,setLoading]=useState(false),[method,setMethod]=useState<'cash'|'online'>('cash'),[errors,setErrors]=useState<Record<string,string>>({});
 const router=useRouter();

 async function submit(e:FormEvent){
  e.preventDefault();
  if(!token||!cart?._id){toast.error('Please sign in and add items to your cart');return}
  if(!cart.products.every(isValidCartProduct)){toast.error('Refresh your cart to restore missing product information before checkout');return}

  const bad:Record<string,string>={};
  if(!form.city.trim())bad.city='City is required';
  if(!form.details.trim())bad.details='Street address is required';
  if(!/^01[0125][0-9]{8}$/.test(form.phone))bad.phone='Enter a valid Egyptian mobile number';
  setErrors(bad);
  if(Object.keys(bad).length)return;

  setLoading(true);
  try{
   const info={shippingAddress:form};
   if(method==='cash'){
    const created=await request<any>(`/orders/${cart._id}`,{method:'POST',body:JSON.stringify(info)},token);
    if(!created?.data?._id && !created?.data?.id && !created?.data?.orderId)throw new Error('The server did not confirm an order ID. Please check your order history before retrying.');
    sessionStorage.setItem('fc_last_order_id',String(created.data._id||created.data.id||created.data.orderId));
    await refresh().catch(()=>{});
    toast.success('Order created successfully');
    router.push('/orders');
   }else{
    const r=await request<any>(`/orders/checkout-session/${cart._id}?url=${encodeURIComponent(window.location.origin)}`,{method:'POST',body:JSON.stringify(info)},token);
    if(r.session?.url)window.location.href=r.session.url;
    else throw Error('Payment URL was not returned')
   }
  }catch(e:any){toast.error(e.message)}
  finally{setLoading(false)}
 }

 return <section className="wrap py-9">
  <nav className="mb-4 text-xs text-slate-500"><Link href="/">Home</Link> / <Link href="/cart">Cart</Link> / Checkout</nav>
  <h1 className="text-2xl font-extrabold">Complete Your Order</h1>
  <p className="mb-8 text-sm text-slate-500">Review your items and complete your purchase</p>

  {!token?<AuthGate/>:!cart?.products?.length?<Empty title="Add products to your cart first"/>:
  <form onSubmit={submit} noValidate className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
   <div className="space-y-6">
    <div className="panel overflow-hidden">
     <h2 className="bg-green-700 px-5 py-4 font-bold text-white">Shipping Address</h2>
     <div className="space-y-5 p-5">
      <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">Delivery information · Please enter an accurate shipping address.</p>
      {([['city','City','e.g. Cairo, Alexandria, Giza'],['details','Street Address','Street name, building number, floor, apartment'],['phone','Phone Number','01xxxxxxxxx']] as const).map(([k,label,ph])=><label className="block text-sm font-semibold" key={k}>
       {label} *
       <input className={'input mt-2 '+(errors[k]?'!border-red-500':'')} value={form[k]} placeholder={ph} onChange={e=>{setForm(v=>({...v,[k]:e.target.value}));setErrors(v=>({...v,[k]:''}))}}/>
       {errors[k]&&<span className="mt-1 block text-xs text-red-600">{errors[k]}</span>}
      </label>)}
     </div>
    </div>

    <div className="panel overflow-hidden">
     <h2 className="bg-green-700 px-5 py-4 font-bold text-white">Payment Method</h2>
     <div className="grid gap-3 p-5">
      {([['cash','Cash on Delivery','Pay when your order arrives at your doorstep'],['online','Pay Online','Secure payment through the provider']] as const).map(([val,label,desc])=><label key={val} className={'flex cursor-pointer items-center gap-3 rounded-lg border p-4 '+(method===val?'border-green-500 bg-green-50':'border-slate-200')}>
       <input type="radio" name="payment" checked={method===val} onChange={()=>setMethod(val)} className="h-4 w-4 shrink-0 accent-green-600"/>
       <span><strong className="block text-sm">{label}</strong><small className="text-slate-500">{desc}</small></span>
      </label>)}
      <div className="rounded-lg bg-green-50 p-3 text-xs text-green-700">Secure & encrypted · Card payments take place on the payment provider's website.</div>
     </div>
    </div>
   </div>

   <aside className="panel overflow-hidden">
    <h2 className="bg-green-700 px-5 py-4 font-bold text-white">Order Summary</h2>
    <div className="space-y-4 p-5">
     {cart.products.map(item=><div className="flex items-center gap-3" key={item.product?._id||item._id}>
      <img src={item.product?.imageCover||'/product-placeholder.svg'} onError={e=>{e.currentTarget.src='/product-placeholder.svg'}} alt={item.product?.title||'Product'} className="h-14 w-14 rounded-lg bg-slate-50 object-contain"/>
      <div className="min-w-0 flex-1">
       <p className="line-clamp-2 text-xs font-semibold">{item.product?.title||'Product unavailable'}</p>
       <span className="text-xs text-slate-500">{item.count} × {item.price} EGP</span>
      </div>
      <b className="text-xs">{item.count*item.price}</b>
     </div>)}
     <div className="flex justify-between border-t pt-4 text-sm"><span>Subtotal</span><b>{cart.totalCartPrice} EGP</b></div>
     <div className="flex justify-between text-sm"><span>Shipping</span><span className="text-green-600">Calculated at checkout</span></div>
     <div className="flex justify-between border-t pt-4 font-bold"><span>Total</span><span className="text-green-600">{cart.totalCartPrice} EGP</span></div>
     <button type="submit" disabled={loading} className="btn w-full">{loading?'Placing order...':'Place Order'}</button>
    </div>
   </aside>
  </form>}
 </section>
}

// ============================================================
// PAGES: LOGIN + REGISTER + AUTHENTICATION FLOWS
// ============================================================
function Auth({mode}:{mode:'login'|'register'|'forgot'|'verify'|'reset'}) {
 const {login}=useStore();
 const router=useRouter();
 const [values,setValues]=useState<Record<string,string>>({});
 const [loading,setLoading]=useState(false);
 const [authError,setAuthError]=useState('');
 const [showPasswordRules,setShowPasswordRules]=useState(false);
 const [passwordValidationAttempted,setPasswordValidationAttempted]=useState(false);
 const [acceptedTerms,setAcceptedTerms]=useState(false);
 const [keepSignedIn,setKeepSignedIn]=useState(true);

 const fields=mode==='login'?['email','password']:mode==='register'?['name','email','password','rePassword','phone']:mode==='forgot'?['email']:mode==='verify'?['resetCode']:['email','newPassword'];
 const titles:{[key:string]:string}={login:'Welcome Back!',register:'Create Your Account',forgot:'Forgot Password',verify:'Verify Reset Code',reset:'Reset Password'};
 const isMainAuth=mode==='login'||mode==='register';
 const isRegister=mode==='register';
 const update=(k:string,v:string)=>{setValues(s=>({...s,[k]:v}));setAuthError('')};

 const passwordChecks=[
  {label:'At least 8 characters',test:(v:string)=>v.length>=8},
  {label:'One uppercase letter (A-Z)',test:(v:string)=>/[A-Z]/.test(v)},
  {label:'One lowercase letter (a-z)',test:(v:string)=>/[a-z]/.test(v)},
  {label:'One number (0-9)',test:(v:string)=>/[0-9]/.test(v)},
  {label:'One special character (e.g. @, #, !)',test:(v:string)=>/[^A-Za-z0-9\s]/.test(v)}
 ];
 const isStrongPassword=(password:string)=>passwordChecks.every(rule=>rule.test(password));
 const passwordStrength=passwordChecks.filter(rule=>rule.test(values.password||'')).length;

 useEffect(()=>{
  if(mode==='reset'){
   const saved=sessionStorage.getItem('fc_reset_email');
   if(saved)setValues(v=>({...v,email:saved}));
  }
 },[mode]);

 function startSocialLogin(provider:'google'|'facebook'){
  const authUrl=provider==='google'
   ?process.env.NEXT_PUBLIC_GOOGLE_AUTH_URL
   :process.env.NEXT_PUBLIC_FACEBOOK_AUTH_URL;

  if(authUrl){
   window.location.assign(authUrl);
   return;
  }

  toast.error(
   `${provider==='google'?'Google':'Facebook'} sign-in needs OAuth configuration from the backend.`
  );
 }

 async function submit(e:FormEvent){
  e.preventDefault();
  setAuthError('');

  if(mode==='register'){
   if(!isStrongPassword(values.password||'')){
    setShowPasswordRules(true);
    setPasswordValidationAttempted(true);
    setAuthError('Please meet all password requirements.');
    return;
   }
   if(values.password!==values.rePassword){
    setAuthError('Passwords do not match. Please try again.');
    return;
   }
   if(!acceptedTerms){
    setAuthError('Please agree to the Terms of Service and Privacy Policy.');
    return;
   }
  }

  setLoading(true);
  try{
   const paths:{[key:string]:string}={
    login:'/auth/signin',
    register:'/auth/signup',
    forgot:'/auth/forgotPasswords',
    verify:'/auth/verifyResetCode',
    reset:'/auth/resetPassword'
   };

   // Keep the existing Route E-commerce API request contract unchanged.
   const r=await request<any>(paths[mode],{
    method:'POST',
    body:JSON.stringify(values)
   });

   if(mode==='login'){
    if(!r?.token||!r?.user)throw new Error('The server response did not include a login token and user.');
    login(r.token,r.user);
    toast.success('Welcome back!');
    router.push('/');
   }else if(mode==='register'){
    toast.success('Account created! Please sign in.');
    router.push('/login');
   }else if(mode==='forgot'){
    sessionStorage.setItem('fc_reset_email',values.email);
    router.push('/verify-code');
   }else if(mode==='verify'){
    router.push('/reset-password');
   }else{
    toast.success('Password updated');
    router.push('/login');
   }
  }catch(e:any){
   const message=e?.message||'Something went wrong. Please try again.';
   const normalized=message.toLowerCase();

   if(mode==='login'){
    if(/user not found|no account|email.*(not found|not registered|does not exist)|account.*not found/.test(normalized)){
     setAuthError('No account found with this email. Please create an account first.');
    }else if(/incorrect password|wrong password|password is incorrect/.test(normalized)){
     setAuthError('Incorrect password. Please try again.');
    }else{
     setAuthError(message);
    }
   }else{
    setAuthError(message);
   }
  }finally{
   setLoading(false);
  }
 }

 const fieldLabels:Record<string,string>={
  name:'Name',
  email:mode==='login'?'Email Address':'Email',
  password:'Password',
  rePassword:'Confirm Password',
  phone:'Phone Number',
  resetCode:'Verification Code',
  newPassword:'New Password'
 };

 const fieldPlaceholders:Record<string,string>={
  name:'Enter your name',
  email:'Enter your email',
  password:mode==='login'?'Enter your password':'Create a strong password',
  rePassword:'Confirm your password',
  phone:'+1 234 567 8900',
  resetCode:'Enter your verification code',
  newPassword:'Enter your new password'
 };

 return (
  <div className="min-h-full bg-[#f7fbf7]">
   <section className={`mx-auto flex min-h-full w-full max-w-[1240px] flex-col ${isRegister ? 'justify-start' : 'justify-center'} px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12`}>
    <div className={`grid ${isRegister ? 'items-start' : 'items-center'} gap-8 md:gap-6 lg:gap-12 ${isRegister?'md:grid-cols-[minmax(0,1fr)_minmax(320px,0.95fr)] lg:grid-cols-[minmax(0,1fr)_minmax(420px,0.92fr)]':'md:grid-cols-[minmax(0,1fr)_minmax(320px,0.95fr)] lg:grid-cols-[minmax(0,1.05fr)_minmax(420px,0.95fr)]'}`}>

     {/* Figma-style welcome / illustration panel */}
     <div className={`min-w-0 ${isRegister?'order-1':'order-1'}`}>
      {isRegister?(
       <div className="mx-auto w-full max-w-[590px] px-1 pt-0 pb-2 sm:px-3 lg:pt-0">
        <h1 className="text-[26px] font-extrabold leading-tight tracking-tight text-[#26352d] sm:text-3xl">
         Welcome to <span className="text-[#159b4b]">FreshCart</span>
        </h1>
        <p className="mt-3 max-w-[520px] text-sm leading-6 text-[#77847c] sm:text-base">
         Join thousands of happy customers who enjoy fresh groceries delivered right to their doorstep.
        </p>

        <div className="mt-6 grid gap-4 sm:mt-8 sm:gap-5">
         {[
          {icon:Star,title:'Premium Quality',desc:'Premium quality products sourced from trusted suppliers.'},
          {icon:Truck,title:'Fast Delivery',desc:'Same-day delivery available in most areas.'},
          {icon:ShieldCheck,title:'Secure Shopping',desc:'Your data and payments are completely secure.'}
         ].map(({icon:Icon,title,desc})=>(
          <div key={title} className="flex items-center gap-3 sm:gap-4">
           <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#d9f8e5] text-[#159b4b] sm:h-12 sm:w-12">
            <Icon size={20}/>
           </span>
           <div className="min-w-0">
            <h3 className="text-sm font-bold text-[#26352d]">{title}</h3>
            <p className="mt-1 text-xs leading-5 text-[#839087] sm:text-sm">{desc}</p>
           </div>
          </div>
         ))}
        </div>

        <div className="mt-6 rounded-2xl border border-[#e8eee9] bg-white p-4 shadow-sm sm:mt-8 sm:p-5">
         <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#d9f8e5] text-lg">👩🏻</div>
          <div>
           <p className="text-sm font-bold text-[#26352d]">Sarah Johnson</p>
           <p className="mt-0.5 tracking-[2px] text-amber-400" aria-label="5 out of 5 stars">★★★★★</p>
          </div>
         </div>
         <p className="mt-3 text-xs italic leading-5 text-[#7b877f] sm:text-sm sm:leading-6">
          “FreshCart has transformed my shopping experience. The quality of the products is outstanding, and the delivery is always on time. Highly recommend!”
         </p>
        </div>
       </div>
      ):(
       <div className="mx-auto flex w-full max-w-[500px] flex-col items-center px-2 py-3 text-center sm:px-4 md:px-1 lg:px-5 lg:py-5">
        <div className="flex h-[225px] w-full max-w-[450px] items-center justify-center overflow-hidden bg-white sm:h-[245px] md:h-[210px] lg:h-[280px]">
         <img
          src="https://storage.googleapis.com/uxpilot-auth.appspot.com/2e5810ff3e-e750761ebcd4ae5907db.png"
          alt="FreshCart shopping cart filled with fresh fruits and vegetables"
          className="h-full w-full scale-[1.18] object-contain"
         />
        </div>
        <h1 className="mt-3 max-w-[440px] text-lg font-extrabold leading-tight text-[#25352c] sm:mt-4 sm:text-xl lg:text-[21px]">
         FreshCart - Your One-Stop Shop for Fresh Products
        </h1>
        <p className="mt-2 max-w-[420px] text-xs leading-5 text-[#7d8981] sm:text-[13px]">
         Join thousands of happy customers who trust FreshCart for their daily grocery needs.
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[10px] font-semibold text-[#39885a] sm:gap-x-5 sm:text-[11px]">
         <span className="inline-flex items-center gap-1.5"><Truck size={12}/> Free Delivery</span>
         <span className="inline-flex items-center gap-1.5"><ShieldCheck size={12}/> Secure Payment</span>
         <span className="inline-flex items-center gap-1.5"><Headset size={12}/> 24/7 Support</span>
        </div>
       </div>
      )}
     </div>

     {/* Authentication form */}
     <div className="order-2 min-w-0">
      {/* Auth card: register has no top border to match the Figma reference */}
      <div className={`mx-auto w-full ${
       mode==='login'
        ? 'max-w-[420px] px-5 py-6 sm:px-7 sm:py-7 md:px-5 md:py-6 lg:px-8 lg:py-8 rounded-2xl border border-[#edf1ed]'
        : mode==='register'
        ? 'max-w-[470px] px-5 py-6 sm:px-7 sm:py-7 md:px-5 md:py-6 lg:px-9 lg:py-9 rounded-2xl border-x border-b border-t-0 border-[#edf1ed]'
        : 'max-w-[470px] px-5 py-6 sm:px-7 sm:py-7 md:px-5 md:py-6 lg:px-9 lg:py-9 rounded-2xl border border-[#edf1ed]'
      } bg-white shadow-[0_10px_35px_rgba(22,55,35,0.08)]`}>
       <div className={`${mode==='login'?'mb-4':'mb-6'} text-center`}>
        {mode==='login'&&<p className="mb-1 text-sm font-bold text-[#159b4b]">FreshCart</p>}
        <h2 className={`${mode==='login'?'text-[25px] sm:text-[27px]':'text-[25px] sm:text-[28px]'} font-extrabold leading-tight text-[#26352d]`}>
         {titles[mode]}
        </h2>
        <p className="mt-2 text-xs leading-5 text-[#87928a] sm:text-sm">
         {mode==='login'
          ?'Sign in to continue your fresh shopping experience'
          :mode==='register'
          ?'Start your fresh journey with us today.'
          :mode==='forgot'
          ?'Enter your email address to reset your password.'
          :mode==='verify'
          ?'Enter the verification code sent to your email.'
          :'Choose a new password for your account.'}
        </p>
       </div>

       {isMainAuth&&(
        <>
         <div className={`grid ${mode==='login'?'grid-cols-1 gap-2':'grid-cols-2 gap-3'}`}>
          <button type="button" onClick={()=>startSocialLogin('google')} className={`flex min-w-0 items-center justify-center gap-2 rounded-lg border border-[#dfe5e0] bg-white px-2 text-xs font-semibold text-[#344039] transition hover:border-[#b8c9bd] hover:bg-[#fbfdfb] ${mode==='login'?'h-11 sm:h-11':'h-11 sm:h-12'} sm:text-sm`}>
           <span className="text-lg font-extrabold leading-none text-[#DB4437]">G</span>
           <span>{mode==='login'?'Continue with Google':'Google'}</span>
          </button>
          <button type="button" onClick={()=>startSocialLogin('facebook')} className={`flex min-w-0 items-center justify-center gap-2 rounded-lg border border-[#dfe5e0] bg-white px-2 text-xs font-semibold text-[#344039] transition hover:border-[#b8c9bd] hover:bg-[#fbfdfb] ${mode==='login'?'h-11 sm:h-11':'h-11 sm:h-12'} sm:text-sm`}>
           <span className="text-lg font-extrabold leading-none text-[#1877F2]">f</span>
           <span>{mode==='login'?'Continue with Facebook':'Facebook'}</span>
          </button>
         </div>
         <div className={`${mode==='login'?'my-4':'my-5'} flex items-center gap-3 text-[11px] text-[#9aa39d]`}>
          <span className="h-px flex-1 bg-[#e8ede9]"/>
          <span>OR CONTINUE WITH EMAIL</span>
          <span className="h-px flex-1 bg-[#e8ede9]"/>
         </div>
        </>
       )}

       <form onSubmit={submit} className={`grid ${mode==='login'?'gap-3':'gap-3.5'}`} noValidate>
        {fields.map(k=>(
         <label className="grid min-w-0 gap-1.5 text-xs font-semibold text-[#344039] sm:gap-2 sm:text-sm" key={k}>
          <span>{fieldLabels[k]||k}<span className="text-red-500">*</span></span>
          <input
           required
           name={mode==='register'&&k==='password'?'freshcart-register-password':mode==='register'&&k==='rePassword'?'freshcart-register-confirm-password':k}
           autoComplete={
            k==='email'?'email':
            mode==='register'&&(k==='password'||k==='rePassword')?'new-password':
            mode==='login'&&k==='password'?'current-password':'off'
           }
           autoCorrect="off"
           spellCheck={false}
           type={k.toLowerCase().includes('password')?'password':k==='email'?'email':'text'}
           inputMode={k==='phone'?'tel':k==='resetCode'?'numeric':undefined}
           className={`w-full min-w-0 rounded-lg border border-[#dfe5e0] bg-white px-3.5 text-sm font-normal text-[#26352d] outline-none transition placeholder:text-[#a5aea8] focus:border-[#18a052] focus:ring-2 focus:ring-[#18a052]/10 autofill:bg-white autofill:shadow-[inset_0_0_0_1000px_white] autofill:[-webkit-text-fill-color:#26352d] ${mode==='login'?'h-11 sm:h-11':'h-11 sm:h-12'} sm:px-4`}
           value={values[k]||''}
           onChange={e=>{
            const nextValue=e.target.value;
            update(k,nextValue);
            if(k==='password'&&mode==='register'){
             setShowPasswordRules(
              !isStrongPassword(nextValue)&&
              (nextValue.length>0||passwordValidationAttempted)
             );
            }
           }}
           placeholder={fieldPlaceholders[k]||`Enter your ${k}`}
          />

          {k==='password'&&mode==='register'&&(
           <div className="mt-1">
            <div className="h-1.5 overflow-hidden rounded-full bg-[#edf1ed]">
             <div
              className={`h-full rounded-full transition-all ${passwordStrength<=2?'bg-red-400':passwordStrength<=4?'bg-amber-400':'bg-[#18a052]'}`}
              style={{width:`${passwordStrength/5*100}%`}}
             />
            </div>
            <div className="mt-1 flex justify-between gap-2 text-[10px] text-[#8b968e]">
             <span>At least 8 characters with numbers and symbols</span>
             <span className="shrink-0 font-semibold">{passwordStrength===5?'Strong':passwordStrength>=3?'Good':'Weak'}</span>
            </div>
            {showPasswordRules&&(
             <ul className="mt-2 grid gap-1 rounded-lg bg-[#f7faf7] p-3">
              {passwordChecks.map((rule,index)=>{
               const valid=rule.test(values.password||'');
               return <li key={index} className={`flex items-center gap-2 text-[11px] ${valid?'text-green-700':'text-slate-500'}`}>
                <span className="w-3 text-center">{valid?'✓':'○'}</span>{rule.label}
               </li>;
              })}
             </ul>
            )}
           </div>
          )}
          {k==='password'&&mode==='login'&&(
           <div className="flex justify-end">
            <Link href="/forgot-password" className="text-[11px] font-semibold text-[#159b4b] hover:underline">Forgot Password?</Link>
           </div>
          )}
         </label>
        ))}

        {mode==='login'&&(
         <label className="mt-0.5 flex cursor-pointer items-center gap-2 text-[11px] text-[#77847c] sm:text-xs">
          <input type="checkbox" checked={keepSignedIn} onChange={e=>setKeepSignedIn(e.target.checked)} className="h-4 w-4 rounded border-[#cbd5ce] accent-[#159b4b]"/>
          Keep me signed in
         </label>
        )}

        {mode==='register'&&(
         <label className="mt-1 flex cursor-pointer items-start gap-2 text-[11px] leading-5 text-[#68766e] sm:text-xs">
          <input type="checkbox" checked={acceptedTerms} onChange={e=>{setAcceptedTerms(e.target.checked);setAuthError('')}} className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#cbd5ce] accent-[#159b4b]"/>
          <span>I agree to the <Link href="/terms" className="font-semibold text-[#159b4b] hover:underline">Terms of Service</Link> and <Link href="/privacy" className="font-semibold text-[#159b4b] hover:underline">Privacy Policy</Link><span className="text-red-500"> *</span></span>
         </label>
        )}

        {authError&&(
         <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700 sm:text-sm">
          <p>{authError}</p>
          {mode==='login'&&authError.includes('No account found')&&(
           <Link href="/register" className="mt-2 inline-block font-bold text-green-700 underline">Create Account →</Link>
          )}
         </div>
        )}

        <button type="submit" disabled={loading} className={`mt-1 flex w-full items-center justify-center rounded-lg bg-[#159f4d] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#118641] disabled:cursor-not-allowed disabled:opacity-60 ${mode==='login'?'h-11 sm:h-12':'h-11 sm:h-12 sm:text-base'}`}>
         {loading?'Please wait...':mode==='login'?'Sign In':mode==='register'?'Create My Account':titles[mode]}
        </button>
       </form>

       <div className={`${mode==='login'?'mt-4':'mt-5'} text-center text-xs text-[#87928a] sm:text-sm`}>
        {mode==='login'?(
         <>New to FreshCart? <Link href="/register" className="font-bold text-[#159b4b] hover:underline">Create an account</Link></>
        ):mode==='register'?(
         <>Already have an account? <Link href="/login" className="font-bold text-[#159b4b] hover:underline">Sign in</Link></>
        ):(
         <Link href="/login" className="font-bold text-[#159b4b] hover:underline">Back to Sign In</Link>
        )}
       </div>
       {mode==='login'&&(
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[9px] text-[#8b968e]">
         <span>♙ SSL Secured</span><span>♧ 50K+ Users</span><span>★ 4.9 Rating</span>
        </div>
       )}
      </div>
     </div>
    </div>

   </section>
  </div>
 );
}
// ============================================================
// PAGE: ORDER HISTORY + ORDER DATA HELPERS
// ============================================================
function getUserId(user:{id?:string,_id?:string}|null,token:string|null):string|undefined{
 if(user?._id||user?.id)return user._id||user.id;
 if(!token)return undefined;
 try{
  const part=token.split('.')[1];
  if(!part)return undefined;
  const normalized=part.replace(/-/g,'+').replace(/_/g,'/');
  const decoded=JSON.parse(atob(normalized.padEnd(Math.ceil(normalized.length/4)*4,'=')));
  const id=decoded.id||decoded._id||decoded.userId||decoded.sub;
  return typeof id==='string'&&id.length>0?id:undefined
 }catch{return undefined}
}

function Orders(){
 const {user,token}=useStore();
 const id=getUserId(user,token);
 const {data,error,loading}=useFetchOrders(token,id);
 const [expanded,setExpanded]=useState<string|null>(null);

 return <>
  <div className="wrap pt-7 text-xs text-slate-500"><Link href="/">Home</Link> / My Orders</div>
  <section className="wrap py-10">
   <div className="mb-7 flex items-center gap-3">
    <div className="rounded-xl bg-green-100 p-3 text-green-700"><Package size={24}/></div>
    <div><h1 className="text-2xl font-extrabold">My Orders</h1><p className="text-sm text-slate-500">Track and manage your orders</p></div>
   </div>

   {!token?<AuthGate/>:
   !id?<div role="alert" className="panel p-6 text-amber-800">We couldn’t identify your account to load orders. Please sign out and sign in again.</div>:
   loading?<div className="skeleton h-64"/>:
   error?<div role="alert" className="panel p-6 text-red-600">Unable to load orders: {error}</div>:
   !data?.length?<Empty title="No orders yet"/>:
   <div className="space-y-4">
    {data.map((order:any)=>{
     const key=String(order._id||order.id);
     const open=expanded===key;
     return <article key={key} className="panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 p-5">
       <div className="flex items-center gap-3">
        <div className="rounded-xl bg-green-50 p-3 text-green-600"><Package size={22}/></div>
        <div>
         <span className="text-xs font-semibold text-amber-600">{order.isDelivered?'Delivered':order.isPaid?'Paid':'Processing'}</span>
         <h2 className="font-bold">Order #{String(order.id||order._id).slice(-9)}</h2>
         <p className="text-xs text-slate-500">{order.createdAt?new Date(order.createdAt).toLocaleString():''} · {order.cartItems?.length||0} items</p>
        </div>
       </div>
       <div className="flex items-center gap-5">
        <strong className="text-green-700">{order.totalOrderPrice} EGP</strong>
        <button type="button" className="rounded-lg border border-slate-200 px-4 py-2 text-sm hover:border-green-500 hover:text-green-700" onClick={()=>setExpanded(open?null:key)} aria-expanded={open}>{open?'Hide details':'Details'}</button>
       </div>
      </div>

      {open&&<div className="border-t bg-slate-50/60 p-5">
       <h3 className="mb-3 text-sm font-bold">Order items</h3>
       <div className="space-y-3">
        {(order.cartItems||[]).map((item:any,i:number)=>{
         const product=item.product||{};
         return <div key={product._id||i} className="flex items-center gap-3 rounded-lg bg-white p-3">
          <img src={product.imageCover||'/product-placeholder.svg'} onError={e=>{e.currentTarget.src='/product-placeholder.svg'}} alt={product.title||'Product'} className="h-14 w-14 rounded-md object-contain"/>
          <div className="min-w-0 flex-1">
           <p className="line-clamp-2 text-sm font-semibold">{product.title||'Product'}</p>
           <p className="text-xs text-slate-500">Quantity: {item.count}</p>
          </div>
          <strong className="text-sm">{item.price} EGP</strong>
         </div>
        })}
       </div>
       {order.shippingAddress&&<div className="mt-4 text-sm text-slate-600"><b>Delivery:</b> {[order.shippingAddress.details,order.shippingAddress.city].filter(Boolean).join(', ')}</div>}
      </div>}
     </article>
    })}
   </div>}
  </section>
 </>
}

function useFetchOrders(token:string|null,id?:string){
 const [data,setData]=useState<any[]|null>(null),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 useEffect(()=>{
  let active=true;
  setData(null);setError('');
  if(!token||!id){setLoading(false);return}
  setLoading(true);
  request<any>('/orders/user/'+encodeURIComponent(id),{},token).then(r=>{
   if(!active)return;
   const orders=Array.isArray(r)?r:Array.isArray(r?.data)?r.data:null;
   if(!orders)throw new Error('Unexpected order history response');
   setData(orders)
  }).catch(e=>{if(active)setError(e.message||'Could not load orders')}).finally(()=>{if(active)setLoading(false)});
  return()=>{active=false}
 },[token,id]);
 return{data,error,loading}
}

// ============================================================
// MAIN PAGE ROUTER: MAP URL PATHS TO PAGE COMPONENTS
// ============================================================
export default function Pages(){
 const pathname=usePathname(),segments=pathname.split('/').filter(Boolean);
 const [root,id]=segments;

 switch(root){
  // Information pages
  case 'support':return <InfoPage title="Help Center" body="For help with your orders, contact our support team."/>;
  case 'shipping':return <InfoPage title="Shipping Information" body="Shipping options and delivery estimates are confirmed during checkout."/>;
  case 'returns':return <InfoPage title="Returns & Refunds" body="For return and refund requests, contact our support team with your order details."/>;
  case 'privacy':return <InfoPage title="Privacy Policy" body="Please contact our support team for the store's complete privacy policy."/>;
  case 'terms':return <InfoPage title="Terms of Service" body="Please contact our support team for the complete terms of service."/>;
  // Shopping pages
  case 'products':return id?<Details id={id}/>:<Catalog/>;
  case 'categories':return <Collections kind="categories" selected={id}/>;
  case 'brands':return <Collections kind="brands" selected={id}/>;
  // Cart, wishlist, checkout, and orders
  case 'wishlist':return <Wish/>;
  case 'cart':return <CartPage/>;
  case 'checkout':return <Checkout/>;
  case 'orders':return <Orders/>;
  case 'profile':return <ProfilePage/>;
  // Account and authentication pages
  case 'login':return <Auth mode="login"/>;
  case 'register':return <Auth mode="register"/>;
  case 'forgot-password':return <PasswordRecovery step="forgot"/>;
  case 'verify-code':return <PasswordRecovery step="verify"/>;
  case 'reset-password':return <PasswordRecovery step="reset"/>;
  default:return <div className="wrap py-32 text-center"><h1 className="text-6xl font-extrabold">404</h1><p className="my-5">Page not found</p><Link href="/" className="btn">Back Home</Link></div>
 }
}

// ============================================================
// PAGE: STATIC INFORMATION (SUPPORT / SHIPPING / RETURNS / POLICIES)
// ============================================================
function InfoPage({title,body}:{title:string,body:string}){
 return <>
  {heading(title,'FreshCart customer information')}
  <section className="wrap py-16">
   <div className="panel max-w-2xl p-8">
    <p className="leading-8 text-[#53645b]">{body}</p>
    <a href="mailto:support@freshcart.com" className="btn mt-6">Contact support</a>
   </div>
  </section>
 </>
}