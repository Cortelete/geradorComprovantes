
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
}

const Input: React.FC<InputProps> = ({ label, ...props }) => {
    return (
        <div>
            <label htmlFor={props.name} className="block text-sm font-medium text-slate-400 mb-1">
                {label}
            </label>
            <input
                id={props.name}
                {...props}
                className="w-full bg-slate-700/50 border border-slate-600 text-slate-200 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition duration-150 ease-in-out"
            />
        </div>
    );
};

export default Input;
