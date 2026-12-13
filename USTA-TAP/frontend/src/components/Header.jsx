import { Link, NavLink, useNavigate } from "react-router-dom";
import { Hammer, Menu, UserRound, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
export default function Header(){
 const {user,logout}=useAuth();const [open,setOpen]=useState(false);const navigate=useNavigate();
 async function handleLogout(){await logout();navigate("/");}
 return <header className="site-header"><div className="container nav-wrap">
  <Link to="/" className="brand"><span className="brand-mark"><Hammer size={19}/></span><span>Usta<span className="brand-accent">Tap</span></span></Link>
  <button className="mobile-menu" onClick={()=>setOpen(!open)} aria-label="Menyunu aç"><Menu/></button>
  <nav className={open?"nav-links show":"nav-links"}>
   <NavLink to="/">Ana səhifə</NavLink><NavLink to="/masters">Ustalar</NavLink><a href="/#how">Necə işləyir?</a>
   {user?<><NavLink to="/dashboard">Şəxsi kabinet</NavLink>{user.role==="MASTER"&&<NavLink to="/master/manage">Usta paneli</NavLink>}{user.role==="ADMIN"&&<NavLink to="/admin">Admin</NavLink>}<button className="nav-logout" onClick={handleLogout}><LogOut size={15}/> Çıxış</button></>:<><Link className="nav-login" to="/login"><UserRound size={16}/> Daxil ol</Link><Link className="button button-small" to="/register">Qeydiyyat</Link></>}
  </nav>
 </div></header>;
}
