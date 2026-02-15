import React from 'react';

const Input = ({ label, type = 'text', className = '', error, ...props }) => {
    return (
        <div className={`flex flex-col gap-1 mb-4 ${className}`}>
            {label && <label className="text-sm font-medium text-[var(--text-secondary)]">{label}</label>}
            <input
                type={type}
                className={`px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[var(--primary-light)] transition-shadow ${error ? 'border-red-500' : 'border-gray-200 focus:border-[var(--primary)]'
                    }`}
                {...props}
            />
            {error && <span className="text-xs text-red-500">{error}</span>}
        </div>
    );
};

export default Input;
