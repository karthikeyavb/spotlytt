import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/Button';

const AdminLogin = () => {
    const [password, setPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { loginAdmin, isAdmin } = useAdminAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const location = useLocation();

    // Prevent accessed if already logged in
    useEffect(() => {
        if (isAdmin) {
            navigate('/admin/launch', { replace: true });
        }
    }, [isAdmin, navigate]);

    const handleLogin = async (e) => {
        e.preventDefault();

        if (!password.trim()) {
            showToast("Password is required", "error");
            return;
        }

        setIsSubmitting(true);
        const res = await loginAdmin(password);

        if (res.success) {
            showToast("Admin access granted", "success");
            const from = location.state?.from?.pathname || '/admin/launch';
            navigate(from, { replace: true });
        } else {
            showToast(res.message || "Invalid credentials", "error");
            setPassword('');
        }
        setIsSubmitting(false);
    };

    return (
        <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gray-800 p-8 md:p-12 rounded-2xl shadow-2xl max-w-md w-full border border-gray-700"
            >
                <div className="flex justify-center mb-8">
                    <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center border border-purple-500/30">
                        <ShieldCheck size={32} className="text-purple-400" />
                    </div>
                </div>

                <h1 className="text-2xl font-bold text-white text-center mb-2">Admin Portal</h1>
                <p className="text-gray-400 text-center mb-8 text-sm">Secure access required. Enter your admin password to continue.</p>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-gray-900 border border-gray-700 text-white rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                                placeholder="Admin Password"
                                autoFocus
                            />
                        </div>
                    </div>

                    <Button
                        type="submit"
                        variant="primary"
                        disabled={isSubmitting}
                        className="w-full justify-center py-4 rounded-xl font-bold shadow-lg shadow-purple-500/20 flex items-center gap-2"
                    >
                        {isSubmitting ? (
                            <span className="animate-pulse">Verifying...</span>
                        ) : (
                            <>Enter Dashboard <ArrowRight size={20} /></>
                        )}
                    </Button>
                </form>

                <div className="mt-8 pt-6 border-t border-gray-700 text-center">
                    <button onClick={() => navigate('/')} className="text-gray-500 hover:text-white transition-colors text-sm">
                        &larr; Return to main site
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default AdminLogin;
