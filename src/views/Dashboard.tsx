import React, { useState, useEffect } from 'react';
import { Plus, Users, ArrowUpRight, ArrowDownLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/src/components/AuthContext';
import { getGroupsForUser, createGroup } from '@/src/services/expenseService';
import { Group, Payment } from '@/src/types';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { formatCurrency } from '@/src/lib/utils';

export const Dashboard = () => {
  const { profile } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]);
  const [allPayments, setAllPayments] = useState<Payment[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [emails, setEmails] = useState<string[]>([]);

  useEffect(() => {
    if (!profile) return;
    
    // Subscribe to groups
    const unsubscribeGroups = getGroupsForUser(profile.uid, (data) => setGroups(data));

    // Global balance calculation (simplified for dashboard)
    // In a real app, we might need a more optimized way to fetch all payments for a user across all groups
    // For now, we'll track balances within groups specifically or via a central payments collection if we changed the schema
    // Let's stick to the current schema and fetch payments for each group
    
    return () => unsubscribeGroups();
  }, [profile]);

  const handleAddEmail = () => {
    if (memberEmail && !emails.includes(memberEmail)) {
      setEmails([...emails, memberEmail]);
      setMemberEmail('');
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    try {
      await createGroup(newGroupName, '', profile.uid, emails);
      setIsModalOpen(false);
      setNewGroupName('');
      setEmails([]);
    } catch (error) {
      console.error(error);
    }
  };

  // Calculate balances from groups (mocked summary for now as we don't fetch all payments globally easily)
  // In a robust app, we'd query payments where fromId == profile.uid OR toId == profile.uid
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <header className="flex justify-between items-end">
        <div>
          <p className="text-sm font-medium text-slate-500 uppercase tracking-widest px-1">Welcome Overview</p>
          <h2 className="text-3xl font-bold text-slate-900 mt-1">Your Dashboard</h2>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-2xl font-semibold shadow-lg shadow-indigo-100 hover:bg-violet-600 hover:shadow-indigo-200 transition-all active:scale-95"
          id="create-group-btn"
        >
          <Plus size={20} />
          New Group
        </button>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between group overflow-hidden relative">
           <div className="absolute top-0 right-0 p-4 text-emerald-50 opacity-20 group-hover:scale-110 transition-transform">
              <ArrowDownLeft size={80} />
           </div>
           <div className="relative z-10">
              <p className="text-sm font-medium text-slate-500">You are owed</p>
              <p className="text-3xl font-black text-emerald-600 mt-1">{formatCurrency(0)}</p>
           </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between group overflow-hidden relative">
           <div className="absolute top-0 right-0 p-4 text-rose-50 opacity-20 group-hover:scale-110 transition-transform">
              <ArrowUpRight size={80} />
           </div>
           <div className="relative z-10">
              <p className="text-sm font-medium text-slate-500">You owe</p>
              <p className="text-3xl font-black text-rose-600 mt-1">{formatCurrency(0)}</p>
           </div>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Users size={20} className="text-indigo-600" />
          Active Groups
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {groups.map((group) => (
            <Link 
              key={group.id} 
              to={`/group/${group.id}`}
              className="bg-white p-5 rounded-3xl border border-slate-100 hover:border-indigo-200 hover:shadow-md transition-all group relative overflow-hidden"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Users size={20} />
                </div>
                <div className="p-2 text-slate-300 group-hover:text-indigo-600 transition-colors">
                  <ChevronRight size={20} />
                </div>
              </div>
              <h4 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{group.name}</h4>
              <p className="text-sm text-slate-500 mt-1">{group.memberIds.length} Members</p>
              
              <div className="mt-6 pt-4 border-t border-slate-50">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Balance</span>
                <p className="text-sm font-medium text-slate-600 mt-1">No pending settlements</p>
              </div>
            </Link>
          ))}
          
          {groups.length === 0 && (
            <div className="col-span-full py-20 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center text-center px-4">
              <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                <Users size={40} className="text-slate-300" />
              </div>
              <h3 className="text-slate-900 font-bold text-lg">No groups yet</h3>
              <p className="text-slate-500 max-w-xs mt-2">Create a new group to start tracking expenses with your friends.</p>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="mt-6 text-indigo-600 font-bold flex items-center gap-2 hover:gap-3 transition-all"
              >
                Create your first group <Plus size={16} />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Basic Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl space-y-6"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-bold text-slate-900">New Group</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                &times;
              </button>
            </div>
            
            <form onSubmit={handleCreateGroup} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Group Name</label>
                <input 
                  type="text" 
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="e.g. Goa Trip 2024"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Add Members (Emails)</label>
                <div className="flex gap-2">
                  <input 
                    type="email" 
                    value={memberEmail}
                    onChange={(e) => setMemberEmail(e.target.value)}
                    placeholder="friend@example.com"
                    className="flex-1 px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                  />
                  <button 
                    type="button"
                    onClick={handleAddEmail}
                    className="p-3 bg-slate-100 text-slate-700 rounded-2xl hover:bg-slate-200 transition-colors"
                  >
                    <Plus size={24} />
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {emails.map(email => (
                    <span key={email} className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full flex items-center gap-1 border border-indigo-100">
                      {email}
                      <button onClick={() => setEmails(emails.filter(e => e !== email))}>&times;</button>
                    </span>
                  ))}
                </div>
              </div>
              
              <button 
                type="submit"
                className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all mt-4"
              >
                Create Group
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};
