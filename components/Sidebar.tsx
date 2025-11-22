
import React from 'react';
import { View } from '../types';
import { HomeIcon, FolderIcon, ArchiveBoxArrowDownIcon, QuestionMarkCircleIcon } from './icons';

interface SidebarProps {
  currentView: View;
  activeParentView: View;
  onNavigate: (view: View) => void;
}

const navItems = [
  { view: 'overview', label: 'Tổng quan', icon: HomeIcon },
  { view: 'records', label: 'Quản lý Hồ sơ', icon: FolderIcon },
  { view: 'archive', label: 'Hồ sơ Lưu trữ', icon: ArchiveBoxArrowDownIcon },
  { view: 'guidance', label: 'Hướng dẫn & Quy định', icon: QuestionMarkCircleIcon },
];

const Sidebar: React.FC<SidebarProps> = ({ currentView, activeParentView, onNavigate }) => {
  const isCurrent = (view: View) => {
    const isChildView = currentView === 'form' || currentView === 'detail';
    if (isChildView) {
      // When on a detail/form page, highlight the parent list view
      return view === activeParentView;
    }
    // Otherwise, just highlight the current top-level view.
    return currentView === view;
  };
  
  return (
    <aside className="w-64 bg-white flex flex-col shadow-lg border-r border-slate-200 flex-shrink-0">
      <div className="px-6 py-5 border-b border-slate-200 text-center">
        <h2 className="text-lg font-bold text-slate-800 uppercase whitespace-nowrap">Thi Đua Khen Thưởng</h2>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(item => {
          const active = isCurrent(item.view as View);
          const Icon = item.icon;
          return (
            <button
              key={item.view}
              onClick={() => onNavigate(item.view as View)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors duration-200 ${
                active
                  ? 'bg-indigo-50 text-indigo-600 font-semibold'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-6 w-6 flex-shrink-0" />
              <span className="text-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
