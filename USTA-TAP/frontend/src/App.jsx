import { Routes,Route,Navigate } from "react-router-dom";
import Header from "./components/Header";import Footer from "./components/Footer";
import Home from "./pages/Home";import Masters from "./pages/Masters";import MasterDetail from "./pages/MasterDetail";
import Auth from "./pages/Auth";import Dashboard from "./pages/Dashboard";import MasterManage from "./pages/MasterManage";import Admin from "./pages/Admin";
import { useAuth } from "./context/AuthContext";
function Protected({children,roles}){const {user,loading}=useAuth();if(loading)return <div className="loading-screen">USTA TAP</div>;if(!user)return <Navigate to="/login" replace/>;if(roles&&!roles.includes(user.role))return <Navigate to="/dashboard" replace/>;return children;}
export default function App(){return <><Header/><Routes>
 <Route path="/" element={<Home/>}/><Route path="/masters" element={<Masters/>}/><Route path="/masters/:id" element={<MasterDetail/>}/>
 <Route path="/login" element={<Auth/>}/><Route path="/register" element={<Auth mode="register"/>}/>
 <Route path="/dashboard" element={<Protected><Dashboard/></Protected>}/>
 <Route path="/master/manage" element={<Protected roles={["MASTER"]}><MasterManage/></Protected>}/>
 <Route path="/admin" element={<Protected roles={["ADMIN"]}><Admin/></Protected>}/>
 <Route path="*" element={<main className="empty-state"><h2>Səhifə tapılmadı</h2><a href="/" className="button">Ana səhifəyə qayıt</a></main>}/>
 </Routes><Footer/></>;}
