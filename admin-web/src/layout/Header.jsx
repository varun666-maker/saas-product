import React from 'react';
import { Search, Bell, Settings, Menu } from 'lucide-react';

export default function Header({ onMenuClick }) {
  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-10">
      <div className="flex items-center gap-4 flex-1">
        <button 
          onClick={onMenuClick}
          className="p-2 -ml-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl lg:hidden transition-all"
          title="Open Menu"
        >
          <Menu size={20} />
        </button>
        
        <div className="relative w-full max-w-xs md:max-w-md hidden sm:block">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-xl bg-gray-50 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            placeholder="Search workers, jobs or customers..."
          />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all">
          <Bell size={20} />
        </button>
        <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all">
          <Settings size={20} />
        </button>
        <div className="h-8 w-px bg-gray-200 mx-1 sm:mx-2"></div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-700 hidden md:inline-block">Service Connect Admin</span>
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold ring-4 ring-blue-50">
            A
          </div>
        </div>
      </div>
    </header>
  );
}
