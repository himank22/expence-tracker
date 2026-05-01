import React, { useState } from 'react';
import { ExternalLink, Phone } from 'lucide-react';

interface PaymentRedirectProps {
  phoneNumber?: string;
  upiId?: string;
  amount: number;
  label?: string;
}

export const PaymentRedirect: React.FC<PaymentRedirectProps> = ({ phoneNumber, upiId, amount, label = "Pay Now" }) => {
  const [copied, setCopied] = useState(false);

  const handlePayment = () => {
    const target = upiId || (phoneNumber ? `${phoneNumber}@upi` : null);
    
    if (!target) {
      return;
    }

    const upiUrl = `upi://pay?pa=${target}&am=${amount}&cu=INR&tn=Group Settlement`;
    window.location.href = upiUrl;
    
    // Copy to clipboard as fallback
    navigator.clipboard.writeText(target);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={handlePayment}
        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-bold shadow-md shadow-indigo-100"
        id={`pay-btn-${(Math.random()*1000).toFixed(0)}`}
      >
        <ExternalLink size={16} />
        {label}
      </button>
      {copied && (
        <p className="text-[10px] text-indigo-600 font-bold animate-pulse">Payment ID copied! Paste in any app.</p>
      )}
    </div>
  );
};
