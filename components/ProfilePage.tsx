
'use client';

import {useEffect,useState,FormEvent} from 'react';
import Link from 'next/link';
import {
  UserRound,MapPin,Settings,LockKeyhole,Save,Plus,Trash2,
  Pencil,Eye,EyeOff,Check,ChevronRight,Phone
} from 'lucide-react';
import toast from 'react-hot-toast';
import {useStore} from './StoreContext';
import {request} from '@/lib/api';

type Address={
  _id:string;
  name:string;
  details:string;
  phone:string;
  city:string;
};

const blank={
  name:'',
  details:'',
  phone:'',
  city:''
};

type Profile={
  name:string;
  email:string;
  phone:string;
};

const emptyProfile:Profile={
  name:'',
  email:'',
  phone:''
};

export default function ProfilePage(){

  const {token,user,login}=useStore();

  const [tab,setTab]=useState<'settings'|'addresses'>('settings');

  const [profile,setProfile]=useState<Profile>(emptyProfile);

  const [originalProfile,setOriginalProfile]=useState<Profile>(emptyProfile);

  // Track which fields the user actually edited.
  const [profileTouched,setProfileTouched]=useState({
    name:false,
    email:false,
    phone:false
  });

  const [password,setPassword]=useState({
    currentPassword:'',
    password:'',
    rePassword:''
  });

  const [address,setAddress]=useState(blank);

  const [addresses,setAddresses]=useState<Address[]>([]);

  const [editing,setEditing]=useState<string|null>(null);

  const [showAddress,setShowAddress]=useState(false);

  const [busy,setBusy]=useState(false);

  const [visible,setVisible]=useState<Record<string,boolean>>({});

  // Load the original profile values.
  useEffect(()=>{
    const initial:Profile={
      name:user?.name||'',
      email:user?.email||'',
      phone:(user as typeof user & {phone?:string})?.phone||''
    };

    setProfile(initial);
    setOriginalProfile(initial);

    setProfileTouched({
      name:false,
      email:false,
      phone:false
    });

  },[user]);

  // Load addresses.
  useEffect(()=>{
    if(!token)return;

    let live=true;

    request<{data:Address[]}>('/addresses',{},token)
      .then(r=>{
        if(live){
          setAddresses(Array.isArray(r.data)?r.data:[]);
        }
      })
      .catch(()=>{});

    return()=>{
      live=false;
    };

  },[token]);

  async function execute(fn:()=>Promise<void>){
    setBusy(true);

    try{
      await fn();
    }catch(e:any){
      toast.error(e.message||'Unable to save changes');
    }finally{
      setBusy(false);
    }
  }

  // UPDATE PROFILE
  const updateProfile=(e:FormEvent)=>{
    e.preventDefault();

    if(!token||!user)return;

    execute(async()=>{

      const payload:Record<string,string>={};

      // Send name ONLY if the name input was edited.
      if(
        profileTouched.name &&
        profile.name.trim()!==originalProfile.name.trim()
      ){
        payload.name=profile.name.trim();
      }

      // Send email ONLY if the email input was edited.
      if(
        profileTouched.email &&
        profile.email.trim().toLowerCase()!==
        originalProfile.email.trim().toLowerCase()
      ){
        payload.email=profile.email.trim();
      }

      // Send phone ONLY if the phone input was edited.
      if(
        profileTouched.phone &&
        profile.phone.trim()!==originalProfile.phone.trim()
      ){
        payload.phone=profile.phone.trim();
      }

      // Nothing changed.
      if(Object.keys(payload).length===0){
        toast('No changes to save');
        return;
      }

      // Send only modified fields.
      console.log('Profile update payload:',payload);

      const r=await request<any>(
        '/users/updateMe/',
        {
          method:'PUT',
          body:JSON.stringify(payload)
        },
        token
      );

      const responseUser=
        r.user||
        r.data?.user||
        r.data||
        {};

      const next={
        ...user,
        ...payload,
        ...responseUser
      };

      login(token,next);

      const saved:Profile={
        name:next.name||profile.name,
        email:next.email||profile.email,
        phone:next.phone||profile.phone
      };

      setProfile(saved);
      setOriginalProfile(saved);

      setProfileTouched({
        name:false,
        email:false,
        phone:false
      });

      toast.success('Profile updated successfully');

    });
  };

  // UPDATE PASSWORD
  const updatePassword=(e:FormEvent)=>{
    e.preventDefault();

    if(!token)return;

    if(password.password!==password.rePassword){
      toast.error('Passwords do not match');
      return;
    }

    execute(async()=>{

      const r=await request<any>(
        '/users/changeMyPassword',
        {
          method:'PUT',
          body:JSON.stringify(password)
        },
        token
      );

      if(r.token){
        login(r.token,{...user!,...r.data});
      }

      setPassword({
        currentPassword:'',
        password:'',
        rePassword:''
      });

      toast.success('Password updated successfully');

    });
  };

  // RELOAD ADDRESSES
  const reloadAddresses=async()=>{
    if(!token)return;

    const r=await request<{data:Address[]}>(
      '/addresses',
      {},
      token
    );

    setAddresses(Array.isArray(r.data)?r.data:[]);
  };

  // SAVE ADDRESS
  const saveAddress=(e:FormEvent)=>{
    e.preventDefault();

    if(!token)return;

    execute(async()=>{

      if(editing){

        await request(
          '/addresses',
          {
            method:'POST',
            body:JSON.stringify(address)
          },
          token
        );

        await request(
          '/addresses/'+editing,
          {method:'DELETE'},
          token
        );

        toast.success('Address replaced successfully');

      }else{

        await request(
          '/addresses',
          {
            method:'POST',
            body:JSON.stringify(address)
          },
          token
        );

        toast.success('Address added successfully');

      }

      await reloadAddresses();

      setShowAddress(false);
      setEditing(null);
      setAddress(blank);

    });
  };

  // DELETE ADDRESS
  const removeAddress=(id:string)=>{
    if(!token)return;

    execute(async()=>{

      await request(
        '/addresses/'+id,
        {method:'DELETE'},
        token
      );

      await reloadAddresses();

      toast.success('Address removed');

    });
  };

  const field=
    'w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-[#13a64e] focus:ring-2 focus:ring-green-100';

  const label=
    'grid gap-2 text-xs font-medium text-slate-700';

  return <>

    <section className="bg-gradient-to-r from-[#11b957] to-[#3ddd79] py-8 text-white">

      <div className="wrap">

        <p className="mb-4 text-xs text-white/85">
          <Link href="/">Home</Link> / My Account
        </p>

        <div className="flex items-center gap-4">

          <div className="rounded-xl bg-white/20 p-3">
            <UserRound size={27} fill="white" strokeWidth={1.7}/>
          </div>

          <div>
            <h1 className="text-2xl font-bold">My Account</h1>
            <p className="mt-1 text-sm text-white/90">
              Manage your addresses and account settings
            </p>
          </div>

        </div>

      </div>

    </section>

    <main className="wrap min-h-[420px] py-6 sm:py-8">

      {!token?

        <div className="panel p-8 text-center">
          <p className="mb-4">
            Please sign in to access your account.
          </p>
          <Link className="btn" href="/login">
            Sign in
          </Link>
        </div>

      :

        <div className="grid items-start gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">

          {/* SIDEBAR */}

          <aside className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2">

            <h2 className="border-b px-3 py-3 text-sm font-bold">
              My Account
            </h2>

            <button
              onClick={()=>setTab('addresses')}
              className={
                'mt-2 flex w-full items-center gap-2 rounded-lg p-3 text-left text-sm transition '+
                (tab==='addresses'
                  ?'bg-green-50 text-green-700'
                  :'text-slate-600 hover:bg-slate-50')
              }
            >
              <MapPin size={17}/>
              <span className="flex-1">My Addresses</span>
              <ChevronRight size={16}/>
            </button>

            <button
              onClick={()=>setTab('settings')}
              className={
                'flex w-full items-center gap-2 rounded-lg p-3 text-left text-sm transition '+
                (tab==='settings'
                  ?'bg-green-50 text-green-700'
                  :'text-slate-600 hover:bg-slate-50')
              }
            >
              <Settings size={17}/>
              <span className="flex-1">Settings</span>
              <ChevronRight size={16}/>
            </button>

          </aside>

          <div className="min-w-0">

            {tab==='settings'?

              <>

                <div className="mb-5">
                  <h2 className="text-lg font-bold">
                    Account Settings
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Update your profile information and change your password
                  </p>
                </div>

                {/* PROFILE INFORMATION */}

                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

                  <form
                    onSubmit={updateProfile}
                    className="space-y-5 p-5 sm:p-7"
                  >

                    <div className="mb-6 flex items-center gap-3">

                      <span className="rounded-xl bg-green-100 p-3 text-green-700">
                        <UserRound size={21}/>
                      </span>

                      <div>
                        <h3 className="text-sm font-bold">
                          Profile Information
                        </h3>
                        <p className="text-xs text-slate-500">
                          Update your personal details
                        </p>
                      </div>

                    </div>

                    <label className={label}>
                      Full Name

                      <input
                        required
                        className={field}
                        value={profile.name}
                        onChange={e=>{
                          setProfile(v=>({
                            ...v,
                            name:e.target.value
                          }));

                          setProfileTouched(v=>({
                            ...v,
                            name:true
                          }));
                        }}
                      />

                    </label>

                    <label className={label}>
                      Email Address

                      <input
                        required
                        type="email"
                        className={field}
                        value={profile.email}
                        onChange={e=>{
                          setProfile(v=>({
                            ...v,
                            email:e.target.value
                          }));

                          setProfileTouched(v=>({
                            ...v,
                            email:true
                          }));
                        }}
                        placeholder="Enter your email"
                      />

                    </label>

                    <label className={label}>
                      Phone Number

                      <input
                        className={field}
                        type="tel"
                        value={profile.phone}
                        onChange={e=>{
                          setProfile(v=>({
                            ...v,
                            phone:e.target.value
                          }));

                          setProfileTouched(v=>({
                            ...v,
                            phone:true
                          }));
                        }}
                        placeholder="01xxxxxxxxx"
                      />

                    </label>

                    <button
                      disabled={busy}
                      className="btn text-xs"
                    >
                      <Save size={15}/>
                      Save Changes
                    </button>

                  </form>

                  <div className="space-y-4 bg-slate-50 p-5 text-xs text-slate-500 sm:p-7">

                    <h3 className="font-bold text-slate-900">
                      Account Information
                    </h3>

                    <div className="flex justify-between">
                      <span>User ID</span>
                      <span className="font-mono">
                        {user?._id||user?.id||'—'}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span>Role</span>
                      <span className="rounded bg-green-100 px-2 py-1 text-green-700">
                        {user?.role||'User'}
                      </span>
                    </div>

                  </div>

                </section>

                {/* CHANGE PASSWORD */}

                <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">

                  <div className="mb-6 flex items-center gap-3">

                    <span className="rounded-xl bg-amber-100 p-3 text-orange-600">
                      <LockKeyhole size={20}/>
                    </span>

                    <div>
                      <h3 className="text-sm font-bold">
                        Change Password
                      </h3>
                      <p className="text-xs text-slate-500">
                        Update your account password
                      </p>
                    </div>

                  </div>

                  <form
                    onSubmit={updatePassword}
                    className="space-y-5"
                  >

                    {([
                      {
                        key:'currentPassword',
                        title:'Current Password',
                        placeholder:'Enter your current password'
                      },
                      {
                        key:'password',
                        title:'New Password',
                        placeholder:'Enter your new password'
                      },
                      {
                        key:'rePassword',
                        title:'Confirm New Password',
                        placeholder:'Confirm your new password'
                      }
                    ] as const).map(x=>(

                      <label key={x.key} className={label}>

                        {x.title}

                        <span className="relative block">

                          <input
                            required
                            minLength={x.key==='password'?6:undefined}
                            className={field+' pr-12'}
                            type={visible[x.key]?'text':'password'}
                            placeholder={x.placeholder}
                            value={password[x.key]}
                            onChange={e=>setPassword(p=>({
                              ...p,
                              [x.key]:e.target.value
                            }))}
                          />

                          <button
                            type="button"
                            aria-label={'Toggle '+x.title+' visibility'}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                            onClick={()=>setVisible(p=>({
                              ...p,
                              [x.key]:!p[x.key]
                            }))}
                          >
                            {visible[x.key]
                              ?<EyeOff size={17}/>
                              :<Eye size={17}/>
                            }
                          </button>

                        </span>

                        {x.key==='password'&&
                          <span className="text-[11px] text-slate-500">
                            Must be at least 6 characters
                          </span>
                        }

                      </label>

                    ))}

                    <button
                      disabled={busy}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#ea7900] px-5 py-3 text-xs font-semibold text-white shadow transition hover:bg-orange-600 disabled:opacity-60"
                    >
                      <LockKeyhole size={14}/>
                      Change Password
                    </button>

                  </form>

                </section>

              </>

            :

              <>

                {/* ADDRESSES */}

                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

                  <div>
                    <h2 className="text-lg font-bold">
                      My Addresses
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Manage your saved delivery addresses
                    </p>
                  </div>

                  <button
                    className="btn text-xs"
                    onClick={()=>{
                      setEditing(null);
                      setAddress(blank);
                      setShowAddress(s=>!s);
                    }}
                  >
                    <Plus size={16}/>
                    Add Address
                  </button>

                </div>

                <div className="grid gap-4 sm:grid-cols-2">

                  {addresses.map(a=>(

                    <article
                      key={a._id}
                      className="rounded-xl border border-slate-200 bg-white p-5"
                    >

                      <div className="flex items-start gap-3">

                        <span className="rounded-lg bg-green-50 p-2 text-green-600">
                          <MapPin size={18}/>
                        </span>

                        <div className="min-w-0 flex-1">

                          <h3 className="font-bold">{a.name}</h3>

                          <p className="mt-1 text-sm text-slate-500">
                            {a.details}
                          </p>

                          <p className="mt-2 text-xs text-slate-500">
                            <Phone size={12} className="mr-1 inline"/>
                            {a.phone} · {a.city}
                          </p>

                        </div>

                        <button
                          disabled={busy}
                          title="Edit address"
                          className="rounded-lg bg-slate-50 p-2"
                          onClick={()=>{
                            setEditing(a._id);
                            setAddress({
                              name:a.name,
                              details:a.details,
                              phone:a.phone,
                              city:a.city
                            });
                            setShowAddress(true);
                          }}
                        >
                          <Pencil size={14}/>
                        </button>

                        <button
                          disabled={busy}
                          title="Delete address"
                          className="rounded-lg bg-red-50 p-2 text-red-500"
                          onClick={()=>{
                            if(confirm('Delete this address?')){
                              removeAddress(a._id);
                            }
                          }}
                        >
                          <Trash2 size={14}/>
                        </button>

                      </div>

                    </article>

                  ))}

                </div>

                {!addresses.length&&!showAddress&&

                  <p className="rounded-xl border border-dashed border-slate-200 p-10 text-center text-sm text-slate-500">
                    No saved addresses yet. Add your first delivery address.
                  </p>

                }

                {showAddress&&

                  <form
                    onSubmit={saveAddress}
                    className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-white p-6"
                  >

                    <h3 className="font-bold">
                      {editing?'Replace Address':'Add New Address'}
                    </h3>

                    {([
                      {
                        key:'name',
                        title:'Address Name',
                        placeholder:'Home'
                      },
                      {
                        key:'details',
                        title:'Street Address',
                        placeholder:'Street, building, floor, apartment'
                      },
                      {
                        key:'city',
                        title:'City',
                        placeholder:'Cairo'
                      },
                      {
                        key:'phone',
                        title:'Phone Number',
                        placeholder:'01xxxxxxxxx'
                      }
                    ] as const).map(x=>(

                      <label className={label} key={x.key}>

                        {x.title}

                        <input
                          className={field}
                          required
                          value={address[x.key]}
                          placeholder={x.placeholder}
                          onChange={e=>setAddress(v=>({
                            ...v,
                            [x.key]:e.target.value
                          }))}
                        />

                      </label>

                    ))}

                    {editing&&

                      <p className="text-xs text-amber-700">
                        The API does not provide a documented update endpoint; saving a replacement deletes the previous address and creates a new one.
                      </p>

                    }

                    <div className="flex gap-3">

                      <button
                        disabled={busy}
                        className="btn text-xs"
                      >
                        <Check size={16}/>
                        Save Address
                      </button>

                      <button
                        type="button"
                        onClick={()=>{
                          setShowAddress(false);
                          setEditing(null);
                          setAddress(blank);
                        }}
                        className="rounded-lg border px-5 py-2 text-sm"
                      >
                        Cancel
                      </button>

                    </div>

                  </form>

                }

              </>

            }

          </div>

        </div>

      }

    </main>

  </>;
}
