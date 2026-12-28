import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { API } from "../api";
import { toast } from "react-toastify";

export default function UploadForm({ onClose }){
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [link, setLink] = useState("");
  const [image, setImage] = useState(null);
  const [category, setCategory] = useState("Electronics");
  const [price, setPrice] = useState("");
  const [tags, setTags] = useState("");
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setStatus(null);
    if (!name || !link) return setStatus({type:'error', msg:'Name and link required'});
    if (!/^https?:\/\//i.test(link)) return setStatus({type:'error', msg:'Link must start with http(s)'});
    if (price && isNaN(Number(price))) return setStatus({type:'error', msg:'Price must be a number'});
    const fd = new FormData();
    fd.append('name', name);
    fd.append('description', description);
    fd.append('purchase_link', link);
    fd.append('category', category);
    if (price) fd.append('price', price);
    if (tags) fd.append('tags', tags);
    if (image) fd.append('image', image);

    setLoading(true);
    try {
      const res = await API.post("/products", fd, { headers: {'Content-Type': 'multipart/form-data'} });
      setStatus({type:'ok', msg: res.data.message || 'Uploaded and verified'});
      toast.success(res.data.message || 'Uploaded and verified');
      // optionally close after short delay and refresh list
      setTimeout(()=> onClose && onClose(), 900);
    } catch (err) {
      const data = err?.response?.data;
      let msg = 'Upload failed';
      if (data?.reason) msg = data.reason;
      else if (data?.error) msg = data.error;
      setStatus({type:'error', msg});
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => e.target === e.currentTarget && onClose && onClose()}
    >
      <motion.div 
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[var(--card)] rounded-xl shadow-2xl border border-white/10"
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <div className="sticky top-0 bg-[var(--card)] border-b border-white/10 p-6 flex justify-between items-center">
          <motion.h3 
            className="text-xl font-bold m-0"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            Upload Product
          </motion.h3>
          <motion.button 
            onClick={()=>onClose && onClose()} 
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </motion.button>
        </div>

        <form onSubmit={submit} className="p-6 space-y-6">
          <motion.div 
            className="space-y-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <label className="block text-sm font-medium text-[var(--muted)]">Product name *</label>
            <input 
              className="w-full px-4 py-3 rounded-lg bg-[var(--glass)] border border-white/10 focus:border-primary focus:outline-none transition-colors" 
              value={name} 
              onChange={e=>setName(e.target.value)} 
              placeholder="e.g. Noise-cancelling headphones" 
              required
            />
          </motion.div>

          <motion.div 
            className="space-y-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <label className="block text-sm font-medium text-[var(--muted)]">Description (optional)</label>
            <textarea 
              className="w-full px-4 py-3 rounded-lg bg-[var(--glass)] border border-white/10 focus:border-primary focus:outline-none transition-colors min-h-[100px] resize-y" 
              value={description} 
              onChange={e=>setDescription(e.target.value)}
              placeholder="Describe the product..."
            />
          </motion.div>

          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="space-y-2">
              <label className="block text-sm font-medium text-[var(--muted)]">Category</label>
              <select 
                className="w-full px-4 py-3 rounded-lg bg-[var(--glass)] border border-white/10 focus:border-primary focus:outline-none transition-colors" 
                value={category} 
                onChange={e=>setCategory(e.target.value)}
              >
                <option>Electronics</option>
                <option>Fashion</option>
                <option>Books</option>
                <option>Home</option>
                <option>Toys</option>
                <option>Other</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-[var(--muted)]">Price (optional)</label>
              <input 
                className="w-full px-4 py-3 rounded-lg bg-[var(--glass)] border border-white/10 focus:border-primary focus:outline-none transition-colors" 
                value={price} 
                onChange={e=>setPrice(e.target.value)} 
                placeholder="e.g. 499" 
                type="number"
                min="0"
                step="0.01"
              />
            </div>
          </motion.div>

          <motion.div 
            className="space-y-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <label className="block text-sm font-medium text-[var(--muted)]">Purchase link (Trusted platforms) *</label>
            <input 
              className="w-full px-4 py-3 rounded-lg bg-[var(--glass)] border border-white/10 focus:border-primary focus:outline-none transition-colors" 
              value={link} 
              onChange={e=>setLink(e.target.value)} 
              placeholder="https://www.amazon.in/..." 
              type="url"
              required
            />
            <div className="text-xs text-[var(--muted)]">Supported: Amazon, Flipkart, Myntra, Ajio, Meesho, Snapdeal, Tata CLiQ, Croma, Nykaa, BigBasket, Grofers, Paytm Mall</div>
          </motion.div>

          <motion.div 
            className="space-y-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <label className="block text-sm font-medium text-[var(--muted)]">Tags (comma-separated)</label>
            <input 
              className="w-full px-4 py-3 rounded-lg bg-[var(--glass)] border border-white/10 focus:border-primary focus:outline-none transition-colors" 
              value={tags} 
              onChange={e=>setTags(e.target.value)} 
              placeholder="sale, new, bestseller" 
            />
          </motion.div>

          <motion.div 
            className="space-y-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <label className="block text-sm font-medium text-[var(--muted)]">Image (optional)</label>
            <motion.div 
              className="border-2 border-dashed border-white/20 rounded-lg p-6 text-center hover:border-primary/50 transition-colors"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <input 
                type="file" 
                accept="image/*" 
                onChange={e=>setImage(e.target.files[0])}
                className="hidden"
                id="image-upload"
              />
              <label htmlFor="image-upload" className="cursor-pointer">
                <svg className="w-8 h-8 mx-auto mb-2 text-[var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <div className="text-sm text-[var(--muted)]">
                  {image ? image.name : "Click to upload image"}
                </div>
              </label>
            </motion.div>
            <div className="text-xs text-[var(--muted)]">Image is optional — we'll also extract title from the target page.</div>
          </motion.div>

          <AnimatePresence>
            {status && (
              <motion.div 
                className={`p-4 rounded-lg border ${
                  status.type === 'error' 
                    ? 'bg-red-500/10 border-red-500/20 text-red-400' 
                    : 'bg-green-500/10 border-green-500/20 text-green-400'
                }`}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-center gap-2">
                  {status.type === 'error' ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                  <span className="font-medium">{status.msg}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div 
            className="flex gap-3 pt-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <motion.button 
              className="flex-1 bg-primary hover:bg-primary-600 text-white py-3 px-6 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed" 
              type="submit" 
              disabled={loading}
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: loading ? 1 : 0.98 }}
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Verifying...
                </div>
              ) : (
                "Upload & Verify"
              )}
            </motion.button>
            <motion.button 
              className="px-6 py-3 border border-white/20 hover:bg-white/10 rounded-lg transition-colors" 
              type="button" 
              onClick={()=>onClose && onClose()}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Cancel
            </motion.button>
          </motion.div>
        </form>
      </motion.div>
    </motion.div>
  );
}
