import React, { useState, useRef, useEffect, ReactNode, createContext, useContext } from 'react';

interface DropdownContextType {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  toggle: () => void;
  close: () => void;
}

const DropdownContext = createContext<DropdownContextType | undefined>(undefined);

export const DropdownMenu: React.FC<{ children: ReactNode; className?: string }> = ({ children, className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <DropdownContext.Provider value={{ isOpen, setIsOpen, toggle: () => setIsOpen(!isOpen), close: () => setIsOpen(false) }}>
      <div className={`relative inline-block text-left ${className || ''}`} ref={ref}>
        {children}
      </div>
    </DropdownContext.Provider>
  );
};

export const DropdownMenuTrigger: React.FC<{ children: ReactNode; asChild?: boolean; className?: string }> = ({ children, asChild, className }) => {
  const { toggle } = useContext(DropdownContext)!;
  
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<any>, {
      onClick: (e: any) => {
        if (children.props.onClick) children.props.onClick(e);
        toggle();
      }
    });
  }

  return <div onClick={toggle} className={`cursor-pointer ${className || ''}`}>{children}</div>;
};

export const DropdownMenuContent: React.FC<{ children: ReactNode; className?: string }> = ({ children, className }) => {
  const { isOpen } = useContext(DropdownContext)!;

  if (!isOpen) return null;

  return (
    <div className={`absolute right-0 z-50 mt-2 origin-top-right rounded-xl border border-white/10 bg-slate-900/95 backdrop-blur-md shadow-2xl ring-1 ring-black ring-opacity-5 focus:outline-none animate-in fade-in slide-in-from-top-2 ${className || 'w-48'}`}>
      <div className="py-1">{children}</div>
    </div>
  );
};

export const DropdownMenuItem: React.FC<{ children: ReactNode; onClick?: () => void; className?: string }> = ({ children, onClick, className }) => {
  const { close } = useContext(DropdownContext)!;

  const handleClick = () => {
    if (onClick) onClick();
    close();
  };

  return (
    <button
      onClick={handleClick}
      className={`block w-full text-left px-4 py-2.5 text-sm text-slate-300 hover:bg-white/10 hover:text-white transition-colors ${className || ''}`}
    >
      {children}
    </button>
  );
};
