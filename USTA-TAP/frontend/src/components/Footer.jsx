import { Link } from "react-router-dom";
import { Hammer, Instagram, Facebook, Phone } from "lucide-react";
export default function Footer() {
  return <footer className="footer"><div className="container footer-grid">
    <div><Link to="/" className="brand footer-brand"><span className="brand-mark"><Hammer size={18}/></span><span>Usta<span className="brand-accent">Tap</span></span></Link><p>Etibarlı ustaları tapmaq artıq daha asandır.</p></div>
    <div><b>Platforma</b><Link to="/masters">Ustaları tap</Link><Link to="/register">Usta kimi qoşul</Link><a href="/#how">Necə işləyir?</a></div>
    <div><b>Əlaqə</b><a href="mailto:info@ustatap.az">info@ustatap.az</a><a href="tel:+994775820999"><Phone size={14}/> +994 77 582 09 99</a></div>
    <div><b>Bizi izləyin</b><div className="socials"><a href="#instagram" aria-label="Instagram"><Instagram/></a><a href="#facebook" aria-label="Facebook"><Facebook/></a></div></div>
  </div><div className="container footer-bottom">© {new Date().getFullYear()} USTA TAP. Bütün hüquqlar qorunur.</div></footer>;
}
