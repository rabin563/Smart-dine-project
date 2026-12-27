import React, { ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: string;
}

export const Dialog: React.FC<DialogProps> = ({ 
  isOpen, 
  onClose, 
  title, 
  description, 
  children, 
  footer,
  maxWidth = "max-w-2xl"
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-md"
          />
          
          {/* Modal Content */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className={`relative w-full ${maxWidth} glass bg-slate-900 border border-white/10 rounded-[48px] shadow-3xl overflow-hidden`}
          >
            {/* Header */}
            <div className="flex justify-between items-start p-10 pb-6">
              <div>
                <h3 className="text-3xl font-black text-slate-100 uppercase tracking-tighter">{title}</h3>
                {description && <p className="text-xs text-slate-500 uppercase tracking-[0.4em] font-black mt-2">{description}</p>}
              </div>
              <button 
                onClick={onClose}
                className="w-12 h-12 rounded-[22px] bg-white/5 flex items-center justify-center text-slate-500 hover:text-white transition-all active:scale-90"
              >
                <X size={24} />
              </button>
            </div>

            {/* Body */}
            <div className="px-10 pb-10 max-h-[70vh] overflow-y-auto thin-scrollbar">
              {children}
            </div>

            {/* Footer */}
            {footer && (
              <div className="p-8 bg-white/5 border-t border-white/5 flex justify-end gap-4">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface AlertDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
}

export const AlertDialog: React.FC<AlertDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Continue",
  cancelText = "Cancel",
  isDestructive = false
}) => {
  return (
    <Dialog 
      isOpen={isOpen} 
      onClose={onClose} 
      title={title} 
      maxWidth="max-w-md"
    >
      <div className="space-y-6">
        <p className="text-slate-400 font-medium leading-relaxed">{message}</p>
        <div className="flex gap-4 pt-4">
          <button 
            onClick={onClose}
            className="flex-1 px-6 py-4 rounded-2xl bg-white/5 text-slate-400 font-black uppercase tracking-widest text-[10px] hover:bg-white/10 transition-all active:scale-95"
          >
            {cancelText}
          </button>
          <button 
            onClick={() => { onConfirm(); onClose(); }}
            className={`flex-1 px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all active:scale-95 shadow-xl ${
              isDestructive ? 'bg-rose-600 text-white shadow-rose-600/20 hover:bg-rose-700' : 'bg-amber-500 text-black shadow-amber-500/20 hover:bg-amber-400'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </Dialog>
  );
};
