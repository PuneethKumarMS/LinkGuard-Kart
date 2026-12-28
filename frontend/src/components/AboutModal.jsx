import React from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function AboutModal({ isOpen, onClose }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[var(--card)] rounded-xl shadow-2xl border border-white/10"
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {/* Header */}
            <div className="sticky top-0 bg-[var(--card)] border-b border-white/10 p-6 flex justify-between items-center">
              <motion.h2
                className="text-2xl font-bold m-0"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                About Link-Verified Shop
              </motion.h2>
              <motion.button
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </motion.button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <h3 className="text-lg font-semibold mb-3 text-[var(--primary)]">What is Link-Verified Shop?</h3>
                <p className="text-[var(--muted)] leading-relaxed">
                  Link-Verified Shop is an advanced e-commerce platform that ensures your safety by verifying product links 
                  before they're shared. We protect you from malicious, fake, or unsafe links by only allowing products 
                  from trusted e-commerce platforms.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <h3 className="text-lg font-semibold mb-3 text-[var(--primary)]">How It Works</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-[var(--primary)] text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">1</div>
                    <div>
                      <p className="font-medium">Upload Product</p>
                      <p className="text-[var(--muted)] text-sm">Add product details, image, and the purchase link</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-[var(--primary)] text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">2</div>
                    <div>
                      <p className="font-medium">Link Verification</p>
                      <p className="text-[var(--muted)] text-sm">Our system checks if the link is from a trusted platform</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-[var(--primary)] text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">3</div>
                    <div>
                      <p className="font-medium">Safety Check</p>
                      <p className="text-[var(--muted)] text-sm">VirusTotal API scans for malicious content</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-[var(--primary)] text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">4</div>
                    <div>
                      <p className="font-medium">Approval</p>
                      <p className="text-[var(--muted)] text-sm">Only verified, safe products are displayed</p>
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <h3 className="text-lg font-semibold mb-3 text-[var(--primary)]">Trusted Platforms</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {[
                    "Amazon (amazon.in, amazon.com)",
                    "Flipkart",
                    "Myntra",
                    "Ajio",
                    "Meesho",
                    "Snapdeal",
                    "Tata CLiQ",
                    "Croma",
                    "Nykaa",
                    "BigBasket",
                    "Grofers",
                    "Paytm Mall"
                  ].map((platform, index) => (
                    <motion.div
                      key={platform}
                      className="bg-[var(--glass)] border border-white/10 rounded-lg p-2 text-center"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.5 + index * 0.05 }}
                    >
                      <span className="text-sm font-medium text-[var(--text)]">{platform}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <h3 className="text-lg font-semibold mb-3 text-[var(--primary)]">Safety Features</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-[var(--glass)] border border-white/10 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="font-medium">Domain Verification</span>
                    </div>
                    <p className="text-[var(--muted)] text-sm">Only trusted e-commerce domains are allowed</p>
                  </div>
                  <div className="bg-[var(--glass)] border border-white/10 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="font-medium">Malware Detection</span>
                    </div>
                    <p className="text-[var(--muted)] text-sm">VirusTotal API scans for malicious content</p>
                  </div>
                  <div className="bg-[var(--glass)] border border-white/10 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="font-medium">URL Structure Check</span>
                    </div>
                    <p className="text-[var(--muted)] text-sm">Validates product page URL patterns</p>
                  </div>
                  <div className="bg-[var(--glass)] border border-white/10 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="font-medium">AI Assistant</span>
                    </div>
                    <p className="text-[var(--muted)] text-sm">Get help with safety tips and platform usage</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="bg-gradient-to-r from-[var(--primary)]/10 to-purple-500/10 border border-[var(--primary)]/20 rounded-lg p-4"
              >
                <h3 className="text-lg font-semibold mb-2 text-[var(--primary)]">Why Use Link-Verified Shop?</h3>
                <ul className="text-[var(--muted)] space-y-1 text-sm">
                  <li>• Protect yourself from phishing and malicious links</li>
                  <li>• Ensure you're buying from legitimate e-commerce platforms</li>
                  <li>• Get verified product information before making purchases</li>
                  <li>• Access a curated collection of safe, verified products</li>
                  <li>• Use our AI assistant for shopping safety guidance</li>
                </ul>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="text-center pt-4 border-t border-white/10"
              >
                <p className="text-[var(--muted)] text-sm">
                  Built for the Smart India Hackathon 2024 • 
                  <span className="text-[var(--primary)]"> Making E-commerce Safer</span>
                </p>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
