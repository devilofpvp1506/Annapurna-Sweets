import React from 'react';

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = "" }) => {
  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'Order Placed': 
        return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'Payment Pending': 
        return 'bg-amber-100 text-amber-600 border-amber-200';
      case 'Payment Verified': 
        return 'bg-indigo-100 text-indigo-600 border-indigo-200';
      case 'Preparing': 
        return 'bg-orange-100 text-orange-600 border-orange-200';
      case 'Shipped': 
        return 'bg-cyan-100 text-cyan-600 border-cyan-200';
      case 'Out for Delivery': 
        return 'bg-blue-100 text-blue-600 border-blue-200';
      case 'Delivered': 
        return 'bg-emerald-100 text-emerald-600 border-emerald-200';
      case 'Cancelled': 
        return 'bg-red-100 text-red-600 border-red-200';
      default: 
        return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusStyles(status)} ${className}`}>
      {status}
    </span>
  );
};
