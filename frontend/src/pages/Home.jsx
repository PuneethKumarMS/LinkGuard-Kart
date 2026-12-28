import React, { useEffect, useMemo, useState } from "react";
import { API, STATIC_BASE } from "../api";
import ProductCard from "../components/ProductCard";
import SearchBar from "../components/SearchBar";
import CategoryFilter from "../components/CategoryFilter";

export default function Home(){
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const fetchProducts = async () => {
    setLoading(true);
    try{
      const res = await API.get("/products");
      setProducts(res.data.items || []);
    } finally { setLoading(false); }
  };

  useEffect(()=>{ fetchProducts(); },[]);

  const filtered = useMemo(()=>{
    return products.filter(p => {
      const matchesSearch = (p.name || p.extracted_title || "").toLowerCase().includes(search.toLowerCase());
      const matchesCat = category === 'All' || (p.category === category);
      return matchesSearch && matchesCat;
    });
  }, [products, search, category]);

  return (
    <div className="max-w-[1100px] mx-auto px-5 py-6">
      <div className="flex items-center gap-3 mb-4">
        <SearchBar value={search} onChange={setSearch} />
        <CategoryFilter value={category} onChange={setCategory} />
      </div>
      {loading ? (
        <div className="center muted">Loading products...</div>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <h2 className="m-0">Products</h2>
            <div className="muted">{filtered.length} shown</div>
          </div>
          <div className="grid" style={{marginTop:20}}>
            {filtered.map(p => <ProductCard key={p.id} product={p} staticBase={STATIC_BASE} />)}
          </div>
          {filtered.length === 0 && <div className="center muted mt-4">No matching products.</div>}
        </>
      )}
    </div>
  );
}


