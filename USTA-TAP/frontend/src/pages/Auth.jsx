import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Hammer, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Auth({ mode="login" }) {
  const isRegister=mode==="register";
  const {login,register}=useAuth();
  const [params]=useSearchParams();
  const [form,setForm]=useState({fullName:"",email:"",password:"",phone:"",city:"Bakı",role:params.get("role")==="MASTER"?"MASTER":"CUSTOMER"});
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const navigate=useNavigate();
  function change(e){setForm({...form,[e.target.name]:e.target.value});}
  async function submit(e){
    e.preventDefault();setError("");setBusy(true);
    try { if(isRegister) await register(form); else await login({email:form.email,password:form.password}); navigate("/dashboard"); }
    catch(err){setError(err.response?.data?.message||"Əməliyyat zamanı xəta baş verdi.");}
    finally{setBusy(false);}
  }
  return <main className="auth-page"><div className="auth-card"><Link to="/" className="brand auth-brand"><span className="brand-mark"><Hammer/></span><span>usta<span className="brand-accent">tap</span></span></Link><span className="eyebrow muted">{isRegister?"USTA TAP AİLƏSİNƏ QOŞUL":"YENİDƏN XOŞ GƏLDİNİZ"}</span><h1>{isRegister?"Hesab yaradın":"Hesabınıza daxil olun"}</h1><p className="auth-sub">{isRegister?"Bir neçə addımda platformaya qoşulun.":"Davam etmək üçün hesab məlumatlarınızı daxil edin."}</p>
    <form onSubmit={submit} className="auth-form">
      {isRegister&&<><label>Ad və soyad<input name="fullName" value={form.fullName} onChange={change} required minLength="2" placeholder="Ad Soyad"/></label><label>Telefon<input name="phone" value={form.phone} onChange={change} placeholder="+994 50 000 00 00"/></label><label>Şəhər<input name="city" value={form.city} onChange={change} required/></label><label>Hesab növü<select name="role" value={form.role} onChange={change}><option value="CUSTOMER">Müştəri</option><option value="MASTER">Usta</option></select></label></>}
      <label>E-poçt<input type="email" name="email" value={form.email} onChange={change} required placeholder="email@example.com"/></label>
      <label>Şifrə<input type="password" name="password" value={form.password} onChange={change} required minLength="8" placeholder="Ən azı 8 simvol"/></label>
      {error&&<div className="form-error">{error}</div>}
      <button className="button auth-submit" disabled={busy}>{busy?"Gözləyin...":isRegister?"Hesab yarat":"Daxil ol"} <ArrowRight size={17}/></button>
    </form>
    <div className="auth-switch">{isRegister?"Artıq hesabınız var?":"Hesabınız yoxdur?"} <Link to={isRegister?"/login":"/register"}>{isRegister?"Daxil olun":"Qeydiyyatdan keçin"}</Link></div>
  </div></main>;
}
