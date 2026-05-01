export type UserRole = 'admin' | 'client';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string | null;
  photoURL?: string | null;
  phoneNumber?: string;
  upiId?: string;
  role: UserRole;
  createdAt: any;
  updatedAt?: any;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  leaderId: string;
  memberIds: string[];
  createdAt: any;
}

export interface Expense {
  id: string;
  groupId: string;
  description: string;
  amount: number;
  paidById: string;
  splitBetween: string[];
  createdAt: any;
}

export interface Payment {
  id: string;
  groupId: string;
  fromId: string;
  toId: string;
  amount: number;
  status: 'pending' | 'completed';
  createdAt: any;
  updatedAt?: any;
}

export interface GroupWithBalances extends Group {
  userBalance: number;
  members: UserProfile[];
}
