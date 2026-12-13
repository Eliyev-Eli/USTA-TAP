import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, MapPin, Star, BadgeCheck, SlidersHorizontal } from "lucide-react";
import { api } from "../api";

export default function Masters() {
  const [params, setParams] = useSearchParams();
  const [q,setQ] = useState(params.get("q")||"");
  const [city,setCity] = useState(params.get("city")||"");
  const [category,setCategory] = useState(params.get("category")||"");
  const [masters,setMasters] = useState([]);
  const [categories,setCategories] = useState([]);
  const [loading,setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const {data}=await api.get("/masters",{params:{q,city,category}});
      setMasters(data.masters);
    } catch { setMasters([]); }
    finally { setLoading(false); }
  }
  useEffect(()=>{api.get("/categories").then(({data})=>setCategories(data.categories)).catch(()=>{});},[]);
  useEffect(()=>{setQ(params.get("q")||"");setCity(params.get("city")||"");setCategory(params.get("category")||"");},[params]);
  useEffect(()=>{load();},[params]);
  function submit(e){e.preventDefault();setParams({q,city,category});}

  return <main className="page-shell"><div className="container">
    <div className="page-intro"><span className="eyebrow muted">USTA KATALOQU</span><h1>İşinizə uyğun ustanı tapın</h1><p>Peşəkarları araşdırın, profilləri müqayisə edin və əlaqə yaradın.</p></div>
    <form className="filter-bar" onSubmit={submit}><label className="filter-search"><Search/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Usta və ya xidmət axtar..."/></label><label><MapPin/><input value={city} onChange={e=>setCity(e.target.value)} placeholder="Şəhər"/></label><label><SlidersHorizontal/><select value={category} onChange={e=>setCategory(e.target.value)}><option value="">Bütün kateqoriyalar</option>{categories.map(c=><option key={c.id} value={c.slug}>{c.name}</option>)}</select></label><button className="button">Axtar</button></form>
    <div className="results-heading"><b>Ustalar</b><span>{masters.length} nəticə</span></div>
    {loading?<div className="empty-state">Ustalar yüklənir...</div>:masters.length===0?<div className="empty-state"><Search size={30}/><h3>Axtarışınıza uyğun usta tapılmadı</h3><p>Filtrləri dəyişərək yenidən cəhd edin.</p></div>:
    <div className="master-grid">{masters.map(m=><Link to={`/masters/${m.id}`} className="master-card" key={m.id}><div className="master-photo">{m.user.avatarUrl?<img src={m.user.avatarUrl} alt=""/>:<div className="avatar-placeholder">{m.user.fullName?.slice(0,1)}</div>}<span className={m.available?"availability":"availability busy"}>{m.available?"Müsait":"Məşğul"}</span></div><div className="master-info"><div className="master-category">{m.category.name}</div><h3>{m.user.fullName} {m.verified&&<BadgeCheck size={17}/>}</h3><p>{m.title}</p><div className="master-meta"><span><MapPin size={14}/>{m.city}</span><span><Star size={14} fill="currentColor"/>{m.rating||"Yeni"}</span></div></div></Link>)}</div>}
  </div></main>;
}
