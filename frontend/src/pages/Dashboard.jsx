import React, { useEffect, useMemo, useState } from "react";
import { API } from "../api";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, XAxis, YAxis, Tooltip, Bar } from "recharts";

const COLORS = ["#10b981", "#ef4444"];

export default function Dashboard(){
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);

  const fetchStats = async () => {
    const res = await API.get('/stats');
    setStats(res.data);
  };
  const fetchRecent = async () => {
    const res = await API.get('/products/all');
    setRecent(res.data.slice(0, 10));
  };

  useEffect(()=>{ fetchStats(); fetchRecent(); }, []);

  const pieData = useMemo(()=>[
    { name: 'Verified', value: stats?.verified_count || 0 },
    { name: 'Blocked', value: stats?.blocked_count || 0 },
  ], [stats]);

  const categoryData = useMemo(()=>{
    const counts = {};
    (stats?.category_counts || []).forEach(({category, count})=>{ counts[category||'Uncategorized']=count; });
    return Object.entries(counts)
      .map(([name, value])=>({ name, value }))
      .sort((a,b)=>b.value-a.value)
      .slice(0,5);
  }, [stats]);

  return (
    <div className="max-w-[1100px] mx-auto px-5 py-6">
      <h2 className="m-0 mb-4">Dashboard</h2>
      {!stats ? (
        <div className="muted">Loading...</div>
      ) : (
        <div className="grid" style={{gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))'}}>
          <div className="card">
            <div className="font-bold mb-2">Verification Ratio</div>
            <div style={{width:'100%', height:220}}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={pieData} innerRadius={50} outerRadius={80} dataKey="value">
                    {pieData.map((entry, index) => (
                      <Cell key={`c-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="card">
            <div className="font-bold mb-2">Top Categories</div>
            <div style={{width:'100%', height:220}}>
              <ResponsiveContainer>
                <BarChart data={categoryData}>
                  <XAxis dataKey="name" hide />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#6366f1" radius={[6,6,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      <div className="card" style={{marginTop:20}}>
        <div className="font-bold mb-2">Recent Uploads</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left">
                <th className="py-2">Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {recent.map(r => (
                <tr key={r.id} className="border-t border-white/10">
                  <td className="py-2">{r.name || r.extracted_title || 'Untitled'}</td>
                  <td>{r.category || '—'}</td>
                  <td>{r.price ? `₹${r.price}` : '—'}</td>
                  <td>{r.verified ? 'Verified' : 'Blocked'}</td>
                  <td>{new Date(r.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


