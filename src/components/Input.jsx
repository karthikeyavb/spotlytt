import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const Input = ({ label, type = 'text', className = '', error, icon, ...props }) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPasswordType = type === 'password';
    const currentType = isPasswordType && showPassword ? 'text' : type;

    return (
        <div className={`flex flex-col gap-1 mb-4 ${className}`}>
            {label && <label className="text-sm font-medium text-[var(--text-secondary)]">{label}</label>}
            <div className="relative">
                {icon && (
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                        {icon}
                    </div>
                )}
                <input
                    type={currentType}
                    className={`w-full ${icon ? 'pl-10' : 'px-4'} ${isPasswordType ? 'pr-10' : 'pr-4'} py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[var(--primary-light)] transition-shadow ${error ? 'border-red-500' : 'border-gray-200 focus:border-[var(--primary)]'
                        }`}
                    {...props}
                />
                {isPasswordType && (
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                    >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                )}
            </div>
            {error && <span className="text-xs text-red-500">{error}</span>}
        </div>
    );
};

export default Input;
