import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList, UserRound, ShieldCheck, Clock3, CheckCircle2 } from "lucide-react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

const statusLabels={PENDING:"Gözləyir",ACCEPTED:"Qəbul edilib",REJECTED:"Rədd edilib",COMPLETED:"Tamamlanıb",CANCELLED:"Ləğv edilib"};
export default function Dashboard(){
  const {user}=useAuth();
  const [requests,setRequests]=useState([]);
  const [overview,setOverview]=useState(null);
  const [error,setError]=useState("");
  async function load(){try{const {data}=await api.get("/requests/mine");setRequests(data.requests);}catch(e){setError(e.response?.data?.message||"Məlumat yüklənmədi.");}}
  useEffect(()=>{load();if(user?.role==="ADMIN")api.get("/admin/overview").then(({data})=>setOverview(data.overview)).catch(()=>{});},[user]);
  async function updateStatus(id,status){await api.patch(`/requests/${id}/status`,{status});load();}
  return <main className="page-shell"><div className="container dashboard-wrap"><div className="dashboard-heading"><div><span className="eyebrow muted">ŞƏXSİ KABİNET</span><h1>Salam, {user?.fullName?.split(" ")[0]}.</h1><p>Hesabınızı və xidmət fəaliyyətinizi buradan idarə edin.</p></div><span className="role-pill"><UserRound size={15}/>{user?.role==="ADMIN"?"Administrator":user?.role==="MASTER"?"Usta":"Müştəri"}</span></div>
    {user?.role==="ADMIN"&&overview&&<div className="stats-grid">{Object.entries({İstifadəçilər:overview.users,Ustalar:overview.masters,Sifarişlər:overview.requests,"Təsdiq gözləyən ustalar":overview.pendingMasters}).map(([k,v])=><div className="stat-card" key={k}><span>{k}</span><b>{v}</b></div>)}</div>}
    <div className="dashboard-section-head"><div><h2><ClipboardList size={21}/> {user?.role==="MASTER"?"Mənə gələn sifarişlər":"Sifarişlərim"}</h2><p>Son müraciətlərin vəziyyəti</p></div>{user?.role==="MASTER"&&<span className="verified-note"><ShieldCheck size={16}/> Profilinizi tamamlayın</span>}</div>
    {error?<div className="empty-state">{error}</div>:requests.length===0?<div className="empty-state"><Clock3/><h3>Hələ sifariş yoxdur</h3><p>{user?.role==="CUSTOMER"?"Usta seçərək ilk xidmət sorğunuzu yarada bilərsiniz.":"Müştərilərdən gələn sorğular burada görünəcək."}</p><Link to="/masters" className="button">Ustalara bax</Link></div>:
    <div className="request-list">{requests.map(r=><article className="request-card" key={r.id}><div><span className="request-id">#{r.id.slice(-6).toUpperCase()}</span><h3>{r.title}</h3><p>{r.description}</p><small>{user?.role==="MASTER"?r.customer.fullName:r.master.user.fullName} · {r.city}</small></div><div className="request-actions"><span className={`status status-${r.status.toLowerCase()}`}>{statusLabels[r.status]}</span>{user?.role==="MASTER"&&r.status==="PENDING"&&<div><button onClick={()=>updateStatus(r.id,"ACCEPTED")} className="mini-action accept">Qəbul et</button><button onClick={()=>updateStatus(r.id,"REJECTED")} className="mini-action">Rədd et</button></div>}{user?.role==="MASTER"&&r.status==="ACCEPTED"&&<button onClick={()=>updateStatus(r.id,"COMPLETED")} className="mini-action accept"><CheckCircle2 size={14}/> Tamamlandı</button>}</div></article>)}</div>}
  </div></main>;
}
