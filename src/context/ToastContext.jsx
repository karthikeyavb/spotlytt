import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const showToast = useCallback((message, type = 'info', duration = 4000) => {
        const id = Date.now().toString() + Math.random().toString(36).substring(2);
        setToasts(prev => [...prev, { id, message, type }]);

        if (duration !== Infinity) {
            setTimeout(() => {
                setToasts(prev => prev.filter(t => t.id !== id));
            }, duration);
        }
    }, []);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            {/* Global Toast Container */}
            <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-3 pointer-events-none">
                <AnimatePresence>
                    {toasts.map((toast) => (
                        <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
                    ))}
                </AnimatePresence>
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
};

// Internal Component for Rendering Individual Toasts
const ToastItem = ({ toast, onRemove }) => {
    // Determine colors/icons based on type
    const isError = toast.type === 'error';
    const isSuccess = toast.type === 'success';

    let Icon = Info;
    let bgColor = 'bg-blue-50';
    let borderColor = 'border-blue-200';
    let iconColor = 'text-blue-500';
    let textColor = 'text-blue-800';

    if (isError) {
        Icon = AlertCircle;
        bgColor = 'bg-red-50';
        borderColor = 'border-red-200';
        iconColor = 'text-red-500';
        textColor = 'text-red-800';
    } else if (isSuccess) {
        Icon = CheckCircle;
        bgColor = 'bg-green-50';
        borderColor = 'border-green-200';
        iconColor = 'text-green-500';
        textColor = 'text-green-800';
    }

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className={`pointer-events-auto flex items-start p-4 rounded-xl shadow-lg border ${bgColor} ${borderColor} max-w-sm w-full backdrop-blur-md`}
        >
            <div className={`shrink-0 mr-3 mt-0.5 ${iconColor}`}>
                <Icon size={20} />
            </div>
            <div className={`flex-1 font-medium text-sm ${textColor}`}>
                {toast.message}
            </div>
            <button
                onClick={() => onRemove(toast.id)}
                className={`shrink-0 ml-4 p-1 rounded-md transition-colors ${iconColor} hover:bg-black/5`}
            >
                <X size={16} />
            </button>
        </motion.div>
    );
};
