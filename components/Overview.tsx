
import React from 'react';
import { User } from '../types';
import { FolderIcon, ArchiveBoxIcon, CheckBadgeIcon, ClipboardDocumentListIcon } from './icons';

interface OverviewProps {
  currentUser: User;
  stats: {
    total: number;
    pending: number;
    approved: number;
    archived: number;
  }
}

const StatCard: React.FC<{ title: string; value: number; icon: React.FC<{className?: string}>; color: string }> = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white p-6 rounded-xl shadow-lg flex items-center gap-6 border-l-4" style={{borderColor: color}}>
        <div className={`p-3 rounded-full`} style={{backgroundColor: `${color}20`}}>
            <Icon className="h-8 w-8" style={{color: color}} />
        </div>
        <div>
            <p className="text-sm font-medium text-slate-500">{title}</p>
            <p className="text-3xl font-bold text-slate-800">{value}</p>
        </div>
    </div>
);


const Overview: React.FC<OverviewProps> = ({ currentUser, stats }) => {
    return (
        <div className="space-y-8 animate-fade-in">
            <div>
                <h1 className="text-3xl font-bold text-slate-800">Chào mừng trở lại, {currentUser.name}!</h1>
                <p className="mt-2 text-lg text-slate-600">Đây là tổng quan về hệ thống quản lý hồ sơ thi đua khen thưởng.</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Tổng số Hồ sơ" value={stats.total} icon={FolderIcon} color="#4f46e5" />
                <StatCard title="Chờ duyệt" value={stats.pending} icon={ClipboardDocumentListIcon} color="#f59e0b" />
                <StatCard title="Đã duyệt" value={stats.approved} icon={CheckBadgeIcon} color="#10b981" />
                <StatCard title="Đã lưu trữ" value={stats.archived} icon={ArchiveBoxIcon} color="#6b7280" />
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-lg">
                <h2 className="text-xl font-semibold text-slate-700">Truy cập nhanh</h2>
                <p className="mt-2 text-slate-500">Sử dụng thanh điều hướng ở trên để truy cập các chức năng chính của hệ thống.</p>
            </div>
        </div>
    );
};

export default Overview;
