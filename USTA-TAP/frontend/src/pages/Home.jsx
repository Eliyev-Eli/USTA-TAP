import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Search, ShieldCheck, Star, Clock3, Wrench, Zap, Droplets, Snowflake, Sofa, Paintbrush, Laptop } from "lucide-react";
import { api } from "../api";

const iconMap = [Zap, Droplets, Snowflake, Sofa, Wrench, Paintbrush, Laptop];
const fallbackCategories = [
  { name: "Elektrik ustası", slug: "elektrik-ustasi" },
  { name: "Santexnik", slug: "santexnik" },
  { name: "Kondisioner ustası", slug: "kondisioner-ustasi" },
  { name: "Mebel ustası", slug: "mebel-ustasi" },
  { name: "Ev təmiri", slug: "ev-temiri" },
  { name: "Boya ustası", slug: "boya-ustasi" },
  { name: "Kompüter ustası", slug: "komputer-ustasi" }
];

export default function Home() {
  const [categories, setCategories] = useState(fallbackCategories);
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const navigate = useNavigate();

  useEffect(() => { api.get("/categories").then(({data}) => data.categories.length && setCategories(data.categories)).catch(() => {}); }, []);
  function search(e) { e.preventDefault(); navigate(`/masters?q=${encodeURIComponent(query)}&city=${encodeURIComponent(city)}`); }

  return <main>
    <section className="hero">
      <div className="hero-shape shape-one"></div><div className="hero-shape shape-two"></div>
      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="eyebrow"><span></span> EVİNİZ ÜÇÜN DOĞRU USTA</div>
          <h1>Yaxşı usta tapmaq<br/>artıq <em>çətin deyil.</em></h1>
          <p className="hero-description">Ehtiyacınıza uyğun peşəkarları kəşf edin, iş nümunələrinə baxın və etibar etdiyiniz ustanı seçin.</p>
          <form className="search-panel" onSubmit={search}>
            <label><span>Xidmət və ya usta</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Məsələn, santexnik"/></label>
            <label><span>Şəhər</span><input value={city} onChange={e=>setCity(e.target.value)} placeholder="Bakı"/></label>
            <button className="button search-button"><Search size={18}/> Usta axtar</button>
          </form>
          <div className="hero-trust"><span><ShieldCheck size={16}/> Yoxlanılmış profillər</span><span><Star size={16}/> Müştəri rəyləri</span></div>
        </div>
        <div className="hero-visual">
          <div className="visual-photo"><img src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1000&q=85" alt="Peşəkar usta iş başında"/></div>
          <div className="floating-note"><span className="note-icon"><ShieldCheck/></span><div><b>Etibarlı seçim</b><small>Doğru usta, rahat xidmət</small></div></div>
          <div className="visual-caption"><b>Peşəkar xidmət</b><span>Keyfiyyətli işin ünvanı</span></div>
        </div>
      </div>
      <div className="container hero-bottom"><span>Gündəlik işlərdən böyük təmirə qədər</span><span className="hero-bottom-line"></span><span>USTA TAP ilə rahatdır</span></div>
    </section>

    <section className="section container">
      <div className="section-heading"><div><span className="eyebrow muted">XİDMƏT SAHƏLƏRİ</span><h2>Hansı xidmətə ehtiyacınız var?</h2><p>İşinizə uyğun kateqoriyanı seçin.</p></div><Link className="text-link" to="/masters">Bütün ustalar <ArrowRight size={17}/></Link></div>
      <div className="category-grid">{categories.slice(0,8).map((cat,i)=>{const Icon=iconMap[i%iconMap.length];return <Link to={`/masters?category=${cat.slug}`} className="category-card" key={cat.id||cat.slug}><span className="category-icon"><Icon size={23}/></span><b>{cat.name}</b><span className="category-arrow"><ArrowRight size={16}/></span></Link>})}</div>
    </section>

    <section className="how-section" id="how"><div className="container"><div className="section-heading centered"><div><span className="eyebrow muted">3 SADƏ ADDIM</span><h2>Usta tapmaq bu qədər asandır</h2><p>Vaxt itirmədən ehtiyacınıza uyğun xidməti əldə edin.</p></div></div>
      <div className="steps-grid"><article><span className="step-number">01</span><div className="step-icon"><Search/></div><h3>Axtarış edin</h3><p>Xidmət sahəsini və şəhəri seçərək uyğun ustaları tapın.</p></article><article><span className="step-number">02</span><div className="step-icon"><Star/></div><h3>Müqayisə edin</h3><p>Profilə, iş nümunələrinə və müştəri rəylərinə nəzər salın.</p></article><article><span className="step-number">03</span><div className="step-icon"><Clock3/></div><h3>Sifariş yaradın</h3><p>Ustaya sorğu göndərin və xidmət barədə razılaşın.</p></article></div>
    </div></section>
    <section className="join-section container"><div><span className="eyebrow">USTASAN?</span><h2>Bacarıqlarını daha çox insana göstər.</h2><p>USTA TAP-da profil yarat, işlərini paylaş və yeni müştərilərlə tanış ol.</p><Link to="/register?role=MASTER" className="button button-light">Usta kimi qoşul <ArrowRight size={17}/></Link></div><div className="join-mark"><Wrench size={90}/></div></section>
  </main>;
}
