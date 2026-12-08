import React from 'react';
import { Wallet } from 'lucide-react';

export default function Brand({ compact = false }) {
  return <div className={`brand ${compact ? 'brand-compact' : ''}`}><span className="brand-icon"><Wallet size={25} strokeWidth={2.5}/></span><span>Expense<span className="brand-purple">Tracker</span></span></div>;
}
