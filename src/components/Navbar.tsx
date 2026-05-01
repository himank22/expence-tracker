import React from 'react';
import { LogOut, User, PieChart } from 'lucide-react';
import { useAuth } from '@/src/components/AuthContext';
import { auth, db } from '@/src/lib/firebase';
import { Link } from 'react-router-dom';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';

export const Navbar = () => {
  const { profile, user } = useAuth();
  const [isProfileModalOpen, setIsProfileModalOpen] = React.useState(false);
  const [phoneNumber, setPhoneNumber] = React.useState(profile?.phoneNumber || '');
  const [upiId, setUpiId] = React.useState(profile?.upiId || '');
  const [isUpdating, setIsUpdating] = React.useState(false);

  // Sync state with profile
  React.useEffect(() => {
    if (profile) {
      setPhoneNumber(profile.phoneNumber || '');
      setUpiId(profile.upiId || '');
    }
  }, [profile]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsUpdating(true);
    try {
      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, {
        phoneNumber,
        upiId,
        updatedAt: serverTimestamp()
      });
      setIsProfileModalOpen(false);
    } catch (error) {
      console.error(error);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <nav className="flex justify-between items-center py-6 border-b border-gray-200 mb-8" id="main-nav">
      <Link to="/" className="flex items-center gap-2 group">
        <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-100 group-hover:scale-110 transition-transform">
          <PieChart size={24} />
        </div>
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
          HisaabKitaab
        </h1>
      </Link>

      <div className="flex items-center gap-4">
        <div className="hidden sm:flex flex-col items-end">
          <span className="text-sm font-semibold">{profile?.displayName}</span>
          <span className="text-xs text-slate-500 uppercase tracking-wider font-medium">{profile?.role}</span>
        </div>
        
        <div className="relative group">
          {profile?.photoURL ? (
            <img 
              src={profile.photoURL} 
              alt="Profile" 
              className="w-10 h-10 rounded-full border-2 border-indigo-50 shadow-sm cursor-pointer"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-10 h-10 rounded-full border-2 border-slate-100 bg-slate-50 flex items-center justify-center text-slate-400 cursor-pointer">
              <User size={20} />
            </div>
          )}
          <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 p-2">
            <button 
              onClick={() => setIsProfileModalOpen(true)}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg transition-colors border-b border-slate-50"
            >
              <User size={16} />
              Profile Settings
            </button>
            <button 
              onClick={() => auth.signOut()}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors mt-1"
            >
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* Profile Settings Modal */}
      {isProfileModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl space-y-6 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-bold text-slate-900">Payment Profile</h3>
              <button onClick={() => setIsProfileModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400">
                <PieChart size={24} className="rotate-45" />
              </button>
            </div>
            
            <p className="text-sm text-slate-500">Add your UPI ID or Phone Number so members can pay your share directly.</p>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 font-mono uppercase text-[10px] tracking-widest">Phone Number</label>
                <input 
                  type="text" 
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 font-mono uppercase text-[10px] tracking-widest">UPI ID / VPA</label>
                <input 
                  type="text" 
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="e.g. yourname@upi"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>

              <button 
                type="submit"
                disabled={isUpdating}
                className="w-full bg-indigo-600 text-white py-4 rounded-full font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all mt-4 disabled:opacity-50"
              >
                {isUpdating ? 'Saving...' : 'Save Settings'}
              </button>
            </form>
          </div>
        </div>
      )}
    </nav>
  );
};
