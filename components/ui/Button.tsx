
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    children: React.ReactNode;
    fullWidth?: boolean;
    variant?: 'primary' | 'secondary';
    isLoading?: boolean;
}

const Button: React.FC<ButtonProps> = ({ children, fullWidth, variant = 'primary', isLoading = false, ...props }) => {
    const baseClasses = "px-4 py-2 rounded-md font-semibold text-white shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 transition-all duration-200 ease-in-out flex items-center justify-center gap-2";
    
    const variantClasses = {
        primary: "bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 active:scale-95 ring-pink-500",
        secondary: "bg-slate-700 hover:bg-slate-600 active:scale-95 ring-slate-500"
    };
    
    const widthClass = fullWidth ? "w-full" : "";
    const disabledClass = props.disabled || isLoading ? "opacity-60 cursor-not-allowed" : "";

    return (
        <button
            {...props}
            disabled={props.disabled || isLoading}
            className={`${baseClasses} ${variantClasses[variant]} ${widthClass} ${disabledClass}`}
        >
            {isLoading && (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            )}
            {children}
        </button>
    );
};

export default Button;