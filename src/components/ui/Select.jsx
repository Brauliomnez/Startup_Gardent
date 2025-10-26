import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export const Select = ({ value, onValueChange, children, className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={`relative ${className}`}>
      {React.Children.map(children, child => {
        if (child.type.displayName === 'SelectTrigger') {
          return React.cloneElement(child, { 
            isOpen, 
            setIsOpen, 
            value, 
            onValueChange 
          });
        }
        if (child.type.displayName === 'SelectContent') {
          return React.cloneElement(child, { 
            isOpen, 
            setIsOpen, 
            value, 
            onValueChange 
          });
        }
        return child;
      })}
    </div>
  );
};

export const SelectTrigger = React.forwardRef(({ 
  className = '', 
  isOpen, 
  setIsOpen, 
  value, 
  onValueChange, 
  children, 
  ...props 
}, ref) => (
  <button
    ref={ref}
    type="button"
    onClick={() => setIsOpen(!isOpen)}
    className={`flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    {...props}
  >
    <span>{value || children}</span>
    <ChevronDown className={`h-4 w-4 opacity-50 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
  </button>
));
SelectTrigger.displayName = 'SelectTrigger';

export const SelectContent = ({ 
  isOpen, 
  setIsOpen, 
  value, 
  onValueChange, 
  children, 
  className = '' 
}) => {
  if (!isOpen) return null;

  return (
    <div className={`absolute top-full left-0 right-0 z-50 mt-1 max-h-60 overflow-auto rounded-md border bg-popover text-popover-foreground shadow-md ${className}`}>
      {React.Children.map(children, child => {
        if (child.type.displayName === 'SelectItem') {
          return React.cloneElement(child, { 
            isSelected: child.props.value === value,
            onSelect: () => {
              onValueChange(child.props.value);
              setIsOpen(false);
            }
          });
        }
        return child;
      })}
    </div>
  );
};

export const SelectItem = React.forwardRef(({ 
  className = '', 
  value, 
  isSelected, 
  onSelect, 
  children, 
  ...props 
}, ref) => (
  <div
    ref={ref}
    onClick={onSelect}
    className={`relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground ${
      isSelected ? 'bg-accent text-accent-foreground' : ''
    } ${className}`}
    {...props}
  >
    {children}
  </div>
));
SelectItem.displayName = 'SelectItem';

export const SelectValue = ({ placeholder = 'Select...' }) => placeholder;