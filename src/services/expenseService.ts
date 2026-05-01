import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  query, 
  where, 
  onSnapshot, 
  serverTimestamp,
  getDocs,
  getDoc,
  deleteDoc
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { Group, Expense, Payment, UserProfile } from '@/src/types';

const GROUPS_COL = 'groups';
const USERS_COL = 'users';

export const createGroup = async (name: string, description: string, leaderId: string, memberEmails: string[]) => {
  try {
    // 1. Get UIDs for member emails
    const q = query(collection(db, USERS_COL), where('email', 'in', memberEmails));
    const snapshot = await getDocs(q);
    const memberIds = snapshot.docs.map(doc => doc.id);
    if (!memberIds.includes(leaderId)) memberIds.push(leaderId);

    const groupData = {
      name,
      description,
      leaderId,
      memberIds,
      createdAt: serverTimestamp()
    };
    const docRef = await addDoc(collection(db, GROUPS_COL), groupData);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, GROUPS_COL);
  }
};

export const addExpense = async (groupId: string, description: string, amount: number, paidById: string, splitBetween: string[]) => {
  const path = `${GROUPS_COL}/${groupId}/expenses`;
  try {
    // 1. Add expense
    const expenseData = {
      description,
      amount,
      paidById,
      splitBetween,
      createdAt: serverTimestamp()
    };
    await addDoc(collection(db, path), expenseData);

    // 2. Generate pending payments
    const splitAmount = amount / splitBetween.length;
    for (const memberId of splitBetween) {
      if (memberId === paidById) continue;
      
      const paymentPath = `${GROUPS_COL}/${groupId}/payments`;
      await addDoc(collection(db, paymentPath), {
        groupId,
        fromId: memberId,
        toId: paidById,
        amount: splitAmount,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const markPaymentCompleted = async (groupId: string, paymentId: string) => {
  const path = `${GROUPS_COL}/${groupId}/payments/${paymentId}`;
  try {
    await updateDoc(doc(db, path), {
      status: 'completed',
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

export const getGroupsForUser = (userId: string, callback: (groups: Group[]) => void) => {
  const q = query(collection(db, GROUPS_COL), where('memberIds', 'array-contains', userId));
  return onSnapshot(q, (snapshot) => {
    const groups = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Group));
    callback(groups);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, GROUPS_COL);
  });
};

export const subscribeToGroupData = (groupId: string, callback: (expenses: Expense[], payments: Payment[]) => void) => {
  const expensesQuery = query(collection(db, `${GROUPS_COL}/${groupId}/expenses`));
  const paymentsQuery = query(collection(db, `${GROUPS_COL}/${groupId}/payments`));

  let expenses: Expense[] = [];
  let payments: Payment[] = [];

  const unsubExpenses = onSnapshot(expensesQuery, (snapshot) => {
    expenses = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense));
    callback(expenses, payments);
  });

  const unsubPayments = onSnapshot(paymentsQuery, (snapshot) => {
    payments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Payment));
    callback(expenses, payments);
  });

  return () => {
    unsubExpenses();
    unsubPayments();
  };
};
