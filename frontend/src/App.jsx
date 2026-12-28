import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import UploadForm from "./components/UploadForm";
import ProtectedRoute from "./components/ProtectedRoute";
import ChatBot from "./components/ChatBot";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';

function AppContent() {
  const [showUpload, setShowUpload] = useState(false);
  const { user } = useAuth();

  // persist theme by toggling root class
  const [dark, setDark] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  useEffect(()=>{
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <BrowserRouter>
      <Navbar onAddProduct={()=>setShowUpload(true)} onToggleTheme={()=>setDark(!dark)} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
      </Routes>
      {showUpload && user && <UploadForm onClose={()=> setShowUpload(false)} />}
      <ChatBot />
      <ToastContainer position="top-right" autoClose={2500} />
    </BrowserRouter>
  );
}

export default function App(){
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
