import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { toast } from "react-toastify";
import AboutModal from "./AboutModal";

export default function Navbar({ onAddProduct, onToggleTheme }){
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  const handleLogout = async () => {
    const result = await logout();
    if (result.success) {
      toast.success("Logged out successfully");
      navigate("/");
    }
    setShowUserMenu(false);
  };

  return (
    <div className="w-full sticky top-0 z-40 bg-[var(--card)]/80 backdrop-blur border-b border-white/10">
      <div className="max-w-[1100px] mx-auto px-5 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-purple-700" />
          <div className="font-extrabold tracking-tight">Link-Verified Shop</div>
        </Link>
        
        {user ? (
          <div className="flex items-center gap-3">
            <NavLink to="/" className={({isActive})=>`px-3 py-2 rounded-md text-[var(--text)] hover:bg-white/10 transition-colors ${isActive? 'bg-white/10' : ''}`}>Home</NavLink>
            <NavLink to="/dashboard" className={({isActive})=>`px-3 py-2 rounded-md text-[var(--text)] hover:bg-white/10 transition-colors ${isActive? 'bg-white/10' : ''}`}>Dashboard</NavLink>
            <button onClick={() => setShowAbout(true)} className="px-3 py-2 rounded-md text-[var(--text)] hover:bg-white/10 transition-colors">About</button>
            <button onClick={onToggleTheme} className="px-3 py-2 rounded-md bg-white/10 text-[var(--text)] hover:bg-white/20 transition-colors">Theme</button>
            <button onClick={onAddProduct} className="px-3 py-2 rounded-md bg-primary text-white hover:bg-primary-600 transition-colors">Add Product</button>
            
            <div className="relative">
              <button 
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 px-3 py-2 rounded-md bg-white/10 hover:bg-white/20 transition-colors text-[var(--text)]"
              >
                <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-white text-sm font-medium">
                  {user.username.charAt(0).toUpperCase()}
                </div>
                <span className="hidden md:block">{user.username}</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-[var(--card)] border border-white/10 rounded-lg shadow-lg py-1">
                  <div className="px-4 py-2 border-b border-white/10">
                    <p className="text-sm font-medium text-[var(--text)]">{user.username}</p>
                    <p className="text-xs text-[var(--muted)]">{user.email}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-[var(--muted)] hover:bg-white/10 transition-colors"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <NavLink to="/" className={({isActive})=>`px-3 py-2 rounded-md text-[var(--text)] hover:bg-white/10 transition-colors ${isActive? 'bg-white/10' : ''}`}>Home</NavLink>
            <button onClick={() => setShowAbout(true)} className="px-3 py-2 rounded-md text-[var(--text)] hover:bg-white/10 transition-colors">About</button>
            <button onClick={onToggleTheme} className="px-3 py-2 rounded-md bg-white/10 text-[var(--text)] hover:bg-white/20 transition-colors">Theme</button>
            <NavLink to="/login" className="px-3 py-2 rounded-md bg-white/10 text-[var(--text)] hover:bg-white/20 transition-colors">Login</NavLink>
            <NavLink to="/register" className="px-3 py-2 rounded-md bg-primary text-white hover:bg-primary-600 transition-colors">Sign Up</NavLink>
          </div>
        )}
      </div>
      
      <AboutModal isOpen={showAbout} onClose={() => setShowAbout(false)} />
    </div>
  );
}


