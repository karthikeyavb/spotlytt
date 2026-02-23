import React from 'react';
import { motion } from 'framer-motion';

const Button = ({ children, variant = 'primary', onClick, className = '', ...props }) => {
  const baseStyle = "px-6 py-2 rounded-xl font-semibold transition-all duration-300 transform active:scale-95 flex items-center justify-center gap-2";

  const variants = {
    primary: "bg-[var(--primary)] text-white hover:bg-[var(--primary-dark)] shadow-md hover:shadow-lg",
    secondary: "bg-[var(--secondary)] text-[var(--primary)] hover:bg-[var(--accent)] hover:text-white",
    outline: "border-2 border-[var(--primary)] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white",
    ghost: "text-[var(--text-secondary)] hover:text-[var(--primary)] hover:bg-[var(--bg-gray)]",
    danger: "bg-red-50 text-red-600 border border-red-100 hover:bg-red-600 hover:text-white shadow-sm hover:shadow-md"
  };

  return (
    <motion.button
      className={`${baseStyle} ${variants[variant]} ${className}`}
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export default Button;
