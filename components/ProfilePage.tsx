'use client';
import {useEffect,useState,FormEvent} from 'react';
import Link from 'next/link';
import {UserRound,MapPin,Settings,LockKeyhole,Save,Plus,Trash2,Pencil,Eye,EyeOff,Check,ChevronRight,Phone,ShieldCheck} from 'lucide-react';
import toast from 'react-hot-toast';
import {useStore} from './StoreContext';
import {request} from '@/lib/api';

type Address={_id:string,name:string,details:string,phone:string,city:string};
const blank={name:'',details:'',phone:'',city:''};
export default function ProfilePage(){
 const {token,user,login}=useStore();
 const [tab,setTab]=useState<'settings'|'addresses'>('settings');
 const [profile,setProfile]=useState({name:'',email:'',phone:''});
 const [password,setPassword]=useState({currentPassword:'',password:'',rePassword:''});
 const [address,setAddress]=useState(blank);
 const [addresses,setAddresses]=useState<Address[]>([]);
 const [editing,setEditing]=useState<string|null>(null);
 const [showAddress,setShowAddress]=useState(false);
 const [busy,setBusy]=useState(false);
 const [visible,setVisible]=useState<Record<string,boolean>>({});
 useEffect(()=>{setProfile({name:user?.name||'',email:user?.email||'',phone:(user as typeof user & {phone?:string})?.phone||''})},[user]);
 useEffect(()=>{if(!token)return;let live=true;request<{data:Address[]}>('/addresses',{},token).then(r=>{if(live)setAddresses(Array.isArray(r.data)?r.data:[])}).catch(()=>{});return()=>{live=false}},[token]);
 async function execute(fn:()=>Promise<void>){setBusy(true);try{await fn()}catch(e:any){toast.error(e.message||'Unable to save changes')}finally{setBusy(false)}}
 const updateProfile=(e:FormEvent)=>{e.preventDefault();if(!token||!user)return;execute(async()=>{
    const payload:Record<string,string>={};
    const currentName=(user.name||'').trim();
    const currentEmail=(user.email||'').trim().toLowerCase();
    const currentPhone=((user as typeof user & {phone?:string}).phone||'').trim();

    if(profile.name.trim()!==currentName)payload.name=profile.name.trim();
    if(profile.email.trim().toLowerCase()!==currentEmail)payload.email=profile.email.trim();
    if(profile.phone.trim() && profile.phone.trim()!==currentPhone)payload.phone=profile.phone.trim();

    if(Object.keys(payload).length===0){toast('No changes to save');return;}

    const r=await request<any>('/users/updateMe/',{method:'PUT',body:JSON.stringify(payload)},token);
    const responseUser=r.user||r.data?.user||r.data||{};
    const next={...user,...payload,...responseUser};
    login(token,next);
    setProfile({
      name:next.name||profile.name,
      email:next.email||profile.email,
      phone:next.phone||profile.phone
    });
    toast.success('Profile updated successfully');
