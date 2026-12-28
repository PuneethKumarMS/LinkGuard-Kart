import React, { useEffect, useState } from "react";

export default function ThemeToggle(){
  const [dark, setDark] = useState(() => {
    const v = localStorage.getItem("theme");
    if (v) return v === "dark";
    // default: prefer dark if user prefers dark via media query
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(()=>{
    if (dark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [dark]);

  return (
    <button onClick={()=>setDark(d => !d)} style={{padding:"8px 10px", borderRadius:10, border:"none", background:"transparent", cursor:"pointer"}}>
      {dark ? "🌙 Dark" : "☀️ Light"}
    </button>
  );
}
