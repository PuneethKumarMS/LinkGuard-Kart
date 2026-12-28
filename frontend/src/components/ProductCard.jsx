import React from "react";
import { motion } from "framer-motion";

export default function ProductCard({ product, staticBase }){
  const title = product.name || product.extracted_title || "Untitled";
  const image = product.image_url || `${staticBase}/static/placeholder.png`;
  const verified = !!product.verified;
  
  return (
    <motion.div 
      className="card" 
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        duration: 0.5,
        ease: "easeOut"
      }}
      whileHover={{ 
        y: -8, 
        scale: 1.02,
        transition: { duration: 0.2 }
      }}
      whileTap={{ scale: 0.98 }}
    >
      <motion.div 
        className="relative overflow-hidden rounded-lg"
        whileHover={{ scale: 1.05 }}
        transition={{ duration: 0.3 }}
      >
        <img 
          src={image} 
          alt={title} 
          className="w-full h-40 object-cover transition-transform duration-300"
          onError={(e) => {
            e.target.src = `${staticBase}/static/placeholder.png`;
          }}
        />
        {verified && (
          <motion.div 
            className="absolute top-2 right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </motion.div>
        )}
      </motion.div>
      
      <div className="flex-1 flex flex-col justify-between mt-3">
        <div>
          <h3 className="font-bold text-[var(--text)] text-sm mb-2 line-clamp-2">{title}</h3>
          {product.description && (
            <p className="text-[var(--muted)] text-xs mb-3 line-clamp-2">
              {product.description.slice(0, 80)}
            </p>
          )}
          {product.price && (
            <p className="text-[var(--primary)] font-semibold text-sm mb-2">
              ₹{product.price}
            </p>
          )}
        </div>
        
        <div className="flex items-center justify-between mt-auto">
          <div>
            {verified ? (
              <motion.div 
                className="badge verified"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3 }}
              >
                Verified
              </motion.div>
            ) : (
              <motion.div 
                className="badge"
                style={{background:"#fee2e2", color:"#991b1b"}}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3 }}
              >
                Blocked
              </motion.div>
            )}
          </div>
          
          <motion.a 
            className="link-btn text-xs px-3 py-2"
            href={product.purchase_link} 
            target="_blank" 
            rel="noopener noreferrer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Buy Now
          </motion.a>
        </div>
      </div>
    </motion.div>
  );
}

