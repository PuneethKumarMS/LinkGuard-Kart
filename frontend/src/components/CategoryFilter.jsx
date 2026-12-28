import React from "react";

const CATEGORIES = ["All", "Electronics", "Fashion", "Books", "Home", "Toys"];

export default function CategoryFilter({ value, onChange }){
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {CATEGORIES.map(cat => (
        <button key={cat}
          onClick={()=>onChange(cat)}
          className={`px-3 py-1 rounded-full border text-sm transition-colors ${value===cat? 'bg-primary text-white border-primary' : 'border-white/10 text-[var(--text)] hover:bg-white/10'}`}
        >{cat}</button>
      ))}
    </div>
  );
}


