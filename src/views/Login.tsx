import React from 'react';
import { LogIn, Wallet, Shield, Users } from 'lucide-react';
import { signInWithGoogle } from '@/src/lib/firebase';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';

export const Login = () => {
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
      navigate('/');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex bg-indigo-600 items-center justify-center p-12 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 p-24 opacity-10">
          <Wallet size={400} />
        </div>
        <div className="relative z-10 max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="p-3 bg-white/20 w-fit rounded-2xl backdrop-blur-xl">
              <Shield size={32} />
            </div>
            <h1 className="text-5xl font-bold leading-tight">Master Your Group Expenses.</h1>
            <p className="text-indigo-100 text-lg leading-relaxed">
              Track, split, and settle up with your friends and family instantly. Secure, transparent, and easy to use.
            </p>
            <div className="flex gap-8 pt-6">
              <div className="space-y-1">
                <span className="text-4xl font-bold italic-serif font-serif">100%</span>
                <p className="text-xs text-indigo-200 uppercase tracking-widest font-semibold">Transparent</p>
              </div>
              <div className="space-y-1">
                <span className="text-4xl font-bold italic-serif font-serif">Fast</span>
                <p className="text-xs text-indigo-200 uppercase tracking-widest font-semibold">Settlements</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center p-8 bg-white">
        <div className="w-full max-w-sm space-y-8">
          <div className="text-center space-y-2">
            <div className="lg:hidden flex justify-center mb-6">
              <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-xl shadow-indigo-200">
                <Wallet size={32} />
              </div>
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">Welcome back</h2>
            <p className="text-slate-500">Sign in to your account to continue</p>
          </div>

          <button
            onClick={handleLogin}
            className="w-full flex items-center justify-center gap-3 px-6 py-4 border-2 border-slate-100 rounded-2xl hover:bg-slate-50 hover:border-indigo-100 transition-all group font-semibold text-slate-700"
            id="google-login-btn"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
            Sign in with Google
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-100"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase overflow-hidden">
              <span className="bg-white px-2 text-slate-400">Trusted by groups worldwide</span>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4">
             {[Users, Shield, Wallet].map((Icon, i) => (
               <div key={i} className="flex flex-col items-center p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <Icon size={20} className="text-indigo-600 mb-2" />
               </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};
