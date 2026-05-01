import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Receipt, 
  CreditCard, 
  Plus, 
  Clock, 
  CheckCircle2, 
  History,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '@/src/components/AuthContext';
import { 
  subscribeToGroupData, 
  addExpense, 
  markPaymentCompleted 
} from '@/src/services/expenseService';
import { Group, Expense, Payment, UserProfile } from '@/src/types';
import { formatCurrency, cn } from '@/src/lib/utils';
import { db } from '@/src/lib/firebase';
import { doc, getDoc, getDocs, collection, query, where } from 'firebase/firestore';
import { PaymentRedirect } from '@/src/components/PaymentRedirect';
import { format } from 'date-fns';

export const GroupDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const [group, setGroup] = useState<Group | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [members, setMembers] = useState<Record<string, UserProfile>>({});
  const [activeTab, setActiveTab] = useState<'expenses' | 'settlements' | 'history'>('expenses');
  
  // Modal states
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [expenseDesc, setExpenseDesc] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [splitWith, setSplitWith] = useState<string[]>([]);

  useEffect(() => {
    if (!id || !profile) return;

    // Fetch Group
    const fetchGroup = async () => {
      const docRef = doc(db, 'groups', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const groupData = { id: docSnap.id, ...docSnap.data() } as Group;
        setGroup(groupData);
        setSplitWith(groupData.memberIds); // Default split between everyone

        // Fetch member profiles
        const membersMap: Record<string, UserProfile> = {};
        const q = query(collection(db, 'users'), where('uid', 'in', groupData.memberIds));
        const membersSnap = await getDocs(q);
        membersSnap.forEach(doc => {
          membersMap[doc.id] = doc.data() as UserProfile;
        });
        setMembers(membersMap);
      }
    };

    fetchGroup();

    // Subscribe to expenses and payments
    const unsubscribe = subscribeToGroupData(id, (exp, pay) => {
      setExpenses(exp.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));
      setPayments(pay);
    });

    return () => unsubscribe();
  }, [id, profile]);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !profile || !expenseDesc || !expenseAmount) return;
    try {
      await addExpense(id, expenseDesc, parseFloat(expenseAmount), profile.uid, splitWith);
      setIsExpenseModalOpen(false);
      setExpenseDesc('');
      setExpenseAmount('');
    } catch (error) {
      console.error(error);
    }
  };

  const handleMarkPaid = async (paymentId: string) => {
    if (!id) return;
    try {
      await markPaymentCompleted(id, paymentId);
    } catch (error) {
      console.error(error);
    }
  };

  if (!group) return null;

  const pendingPayments = payments.filter(p => p.status === 'pending');
  const completedPayments = payments.filter(p => p.status === 'completed');

  // Filter payments for current user
  const userOwes = pendingPayments.filter(p => p.fromId === profile?.uid);
  const userIsOwed = pendingPayments.filter(p => p.toId === profile?.uid);

  return (
    <div className="space-y-6 pb-20">
      <Link to="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors font-medium">
        <ArrowLeft size={18} /> Back to Dashboard
      </Link>

      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight">{group.name}</h2>
          <p className="text-slate-500 mt-1 flex items-center gap-2">
            <Info size={14} /> Group Leader: {members[group.leaderId]?.displayName || 'Loading...'}
          </p>
        </div>
        <button
          onClick={() => setIsExpenseModalOpen(true)}
          className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:bg-violet-600 transition-all flex items-center justify-center gap-2 active:scale-95"
          id="add-expense-trigger"
        >
          <Plus size={20} /> Add Expense
        </button>
      </header>

      {/* Tabs */}
      <div className="flex p-1 bg-slate-100 rounded-2xl w-full sm:w-fit">
        {[
          { id: 'expenses', label: 'Expenses', icon: Receipt },
          { id: 'settlements', label: 'Settlements', icon: CreditCard },
          { id: 'history', label: 'Completed', icon: History }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "flex-1 sm:flex-none flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all",
              activeTab === tab.id 
                ? "bg-white text-indigo-600 shadow-sm" 
                : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
            )}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'expenses' && (
            <div className="space-y-4">
              {expenses.length === 0 ? (
                <div className="bg-white p-12 rounded-3xl border border-slate-100 text-center space-y-4">
                   <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                      <Receipt size={32} className="text-slate-300" />
                   </div>
                   <p className="text-slate-500 font-medium">No expenses yet. Start tracking your spending!</p>
                </div>
              ) : (
                expenses.map((expense) => (
                  <div key={expense.id} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between group overflow-hidden relative">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                        <Receipt size={24} />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">{expense.description}</h4>
                        <p className="text-xs text-slate-500 mt-0.5 uppercase tracking-wider font-bold">
                          Paid by {members[expense.paidById]?.displayName || 'Unknown'} 
                          {expense.createdAt && ` • ${format(expense.createdAt.toDate(), 'MMM d, h:mm a')}`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-black text-slate-900">{formatCurrency(expense.amount)}</p>
                      <p className="text-xs text-slate-400 mt-1">Split between {expense.splitBetween.length} members</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'settlements' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest pl-1">You Owe</h4>
                {userOwes.length === 0 && (
                  <div className="p-10 bg-emerald-50/30 rounded-3xl border border-emerald-100 flex items-center justify-center text-emerald-600 italic">
                    <p className="font-medium text-sm">All clear! No pending payments.</p>
                  </div>
                )}
                {userOwes.map((p) => (
                  <div key={p.id} className="bg-white p-5 rounded-3xl border-l-4 border-l-rose-500 border border-slate-100 shadow-sm space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-xs text-slate-400 font-bold uppercase">To settle with</p>
                        <p className="text-lg font-bold text-slate-900">{members[p.toId]?.displayName}</p>
                      </div>
                      <p className="text-xl font-black text-rose-600">{formatCurrency(p.amount)}</p>
                    </div>
                    <div className="pt-2">
                       <PaymentRedirect 
                          phoneNumber={members[p.toId]?.phoneNumber} 
                          upiId={members[p.toId]?.upiId}
                          amount={p.amount} 
                          label={`Pay ${members[p.toId]?.displayName?.split(' ')[0]}`}
                       />
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest pl-1">You are Owed</h4>
                {userIsOwed.length === 0 && (
                  <div className="p-10 bg-slate-50/50 rounded-3xl border border-slate-100 flex items-center justify-center text-slate-400 italic">
                    <p className="font-medium text-sm">Nobody owes you right now.</p>
                  </div>
                )}
                {userIsOwed.map((p) => (
                  <div key={p.id} className="bg-white p-5 rounded-3xl border-l-4 border-l-emerald-500 border border-slate-100 shadow-sm space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-xs text-slate-400 font-bold uppercase">Pending from</p>
                        <p className="text-lg font-bold text-slate-900">{members[p.fromId]?.displayName}</p>
                      </div>
                      <p className="text-xl font-black text-emerald-600">{formatCurrency(p.amount)}</p>
                    </div>
                    {(profile?.uid === p.toId || profile?.uid === group.leaderId) && (
                      <button
                        onClick={() => handleMarkPaid(p.id)}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition-colors text-sm font-bold"
                      >
                        <CheckCircle2 size={16} /> Mark as Received
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-3">
              {completedPayments.length === 0 && (
                <div className="p-12 text-center text-slate-400">
                  <p>No payment history yet.</p>
                </div>
              )}
              {completedPayments.map((p) => (
                <div key={p.id} className="bg-white px-5 py-3 rounded-2xl border border-slate-50 flex items-center justify-between text-sm opacity-70">
                   <div className="flex items-center gap-3">
                      <CheckCircle2 size={16} className="text-emerald-500" />
                      <p className="text-slate-600">
                        <span className="font-bold">{members[p.fromId]?.displayName}</span> paid 
                        <span className="font-bold text-slate-900"> {formatCurrency(p.amount)}</span> to 
                        <span className="font-bold font-slate-900"> {members[p.toId]?.displayName}</span>
                      </p>
                   </div>
                   {p.updatedAt && (
                      <p className="text-[10px] uppercase font-bold text-slate-300">
                        {format(p.updatedAt.toDate(), 'MMM d')}
                      </p>
                   )}
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Expense Modal */}
      {isExpenseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl space-y-6"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-bold text-slate-900">Add Expense</h3>
              <button onClick={() => setIsExpenseModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                &times;
              </button>
            </div>
            
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 font-mono">DESCRIPTION</label>
                <input 
                  type="text" 
                  value={expenseDesc}
                  onChange={(e) => setExpenseDesc(e.target.value)}
                  placeholder="e.g. Dinner"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 font-mono">AMOUNT (INR)</label>
                <input 
                  type="number" 
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-2xl font-black"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 font-mono">SPLIT BETWEEN</label>
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                  {group.memberIds.map(uid => (
                    <button
                      key={uid}
                      type="button"
                      onClick={() => {
                        if (splitWith.includes(uid)) {
                          setSplitWith(splitWith.filter(u => u !== uid));
                        } else {
                          setSplitWith([...splitWith, uid]);
                        }
                      }}
                      className={cn(
                        "px-3 py-2 text-xs font-bold rounded-xl border transition-all text-left truncate",
                        splitWith.includes(uid) 
                          ? "bg-indigo-600 text-white border-indigo-600" 
                          : "bg-white text-slate-500 border-slate-200 hover:border-indigo-300"
                      )}
                    >
                      {members[uid]?.displayName || uid}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-slate-400 mt-2">SELECTED: {splitWith.length} MEMBERS</p>
              </div>
              
              <button 
                type="submit"
                disabled={splitWith.length === 0}
                className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all mt-4 disabled:opacity-50"
                id="save-expense-btn"
              >
                Save Expense
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
