import React from "react";

export default function SearchBar({ value, onChange }){
  return (
    <div className="flex-1">
      <input
        className="w-full px-4 py-2 rounded-lg bg-[var(--glass)] border border-white/10 text-[var(--text)] placeholder-[var(--muted)] focus:border-primary focus:outline-none transition-colors"
        placeholder="Search products..."
        value={value}
        onChange={(e)=>onChange(e.target.value)}
      />
    </div>
  );
}


