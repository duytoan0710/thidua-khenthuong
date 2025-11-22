import React, { useState, useMemo } from 'react';
import { AwardRecord, RecordStatus, User, UserRole } from '../types';
import { PencilIcon, TrashIcon, PlusIcon, ChevronDownIcon } from './icons';

interface RecordListProps {
  records: AwardRecord[];
  onSelectRecord: (id: string) => void;
  onDeleteRecord: (id: string) => void;
  onEditRecord: (id:string) => void;
  onAddNew: () => void;
  currentUser: User;
  title: string;
  allowAdd?: boolean;
}

const statusColorMap: { [key in RecordStatus]: string } = {
  [RecordStatus.Draft]: 'bg-slate-200 text-slate-700',
  [RecordStatus.Submitted]: 'bg-blue-200 text-blue-800',
  [RecordStatus.Approved]: 'bg-green-200 text-green-800',
  [RecordStatus.Rejected]: 'bg-red-200 text-red-800',
  [RecordStatus.Archived]: 'bg-gray-200 text-gray-800',
};

const RecordList: React.FC<RecordListProps> = ({ records, onSelectRecord, onDeleteRecord, onEditRecord, currentUser, onAddNew, title, allowAdd = true }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedTabs, setExpandedTabs] = useState<Record<string, boolean>>({});

  const filteredRecords = useMemo(() => {
    if (!searchTerm) return records;
    return records.filter(record =>
      record.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [records, searchTerm]);

  // FIX: Move all hook calls to the top level before any conditional returns to follow the Rules of Hooks.
  const pendingRecords = useMemo(() => filteredRecords.filter(r => r.status === RecordStatus.Submitted), [filteredRecords]);
  const approvedRecords = useMemo(() => filteredRecords.filter(r => r.status === RecordStatus.Approved), [filteredRecords]);
  const rejectedRecords = useMemo(() => filteredRecords.filter(r => r.status === RecordStatus.Rejected), [filteredRecords]);
  const draftRecords = useMemo(() => filteredRecords.filter(r => r.status === RecordStatus.Draft), [filteredRecords]);
  
  const canEdit = (record: AwardRecord) => {
    if (currentUser.role === UserRole.Admin) return true;
    if (currentUser.role === UserRole.Staff && record.creatorId === currentUser.id && record.status === RecordStatus.Draft) return true;
    return false;
  };

  const canDelete = (record: AwardRecord) => {
    if (currentUser.role === UserRole.Admin) return true;
    if (currentUser.role === UserRole.Staff && record.creatorId === currentUser.id && record.status === RecordStatus.Draft) return true;
    return false;
  }
  
  const renderEmptyState = () => {
     let emptyTitle = "Chưa có hồ sơ nào";
     let message = "Dữ liệu hồ sơ sẽ được hiển thị tại đây.";

     if (currentUser.role === UserRole.Council && title.includes('Quản lý')) {
         emptyTitle = "Không có hồ sơ cần xét duyệt";
         message = "Tất cả các hồ sơ đã được xử lý hoặc chưa có hồ sơ mới nào được trình lên.";
     } else if (currentUser.role === UserRole.Staff) {
         message = "Bạn chưa tạo hồ sơ nào. Hãy bắt đầu bằng cách nhấn vào nút 'Tạo hồ sơ mới'.";
     }

      return (
        <div className="text-center py-16 px-6 bg-white rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold text-slate-700">{emptyTitle}</h2>
          <p className="mt-2 text-slate-500">{message}</p>
        </div>
      );
  }

  // Logic for the simple table view (used for Archive page)
  const renderSimpleTable = (tableRecords: AwardRecord[]) => (
     <div className="bg-white shadow-lg rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Tên hồ sơ</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Danh hiệu</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Ngày tạo</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Trạng thái</th>
              <th scope="col" className="relative px-6 py-3">
                <span className="sr-only">Hành động</span>
              </th>
            </tr>
          </thead>
          {tableRecords.length > 0 ? (
            <tbody className="bg-white divide-y divide-slate-200">
                {[...tableRecords].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((record) => (
                <tr key={record.id} className="hover:bg-slate-50 transition-colors duration-200 cursor-pointer" onClick={() => onSelectRecord(record.id)}>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-indigo-600 hover:text-indigo-800 text-left">
                            {record.title}
                        </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{record.category}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{new Date(record.date).toLocaleDateString('vi-VN')}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColorMap[record.status]}`}>
                        {record.status}
                    </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-4">
                        {canEdit(record) && (
                            <button
                            onClick={(e) => { e.stopPropagation(); onEditRecord(record.id); }}
                            className="text-slate-500 hover:text-indigo-600 transition-colors"
                            aria-label="Sửa"
                            >
                            <PencilIcon className="h-5 w-5" />
                            </button>
                        )}
                        {canDelete(record) && (
                            <button
                            onClick={(e) => { e.stopPropagation(); onDeleteRecord(record.id); }}
                            className="text-slate-500 hover:text-red-600 transition-colors"
                            aria-label="Xóa"
                            >
                            <TrashIcon className="h-5 w-5" />
                            </button>
                        )}
                    </div>
                    </td>
                </tr>
                ))}
            </tbody>
          ) : (
            <tbody>
                <tr>
                    <td colSpan={5} className="text-center py-12 px-6 text-slate-500">
                        Không có hồ sơ nào phù hợp.
                    </td>
                </tr>
            </tbody>
          )}
        </table>
      </div>
    </div>
  )

  if (title === "Hồ sơ Lưu trữ") {
    return (
       <div className="animate-fade-in">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
            <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
             <div className="w-full sm:w-auto flex items-center gap-4">
                <div className="relative w-full sm:w-64">
                    <input
                    type="text"
                    placeholder="Tìm kiếm theo tên hồ sơ..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-4 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                    />
                </div>
            </div>
        </div>
        {filteredRecords.length === 0 ? renderEmptyState() : renderSimpleTable(filteredRecords)}
       </div>
    );
  }

  // --- NEW LOGIC FOR "Quản lý Hồ sơ" ---
  const handleToggle = (tabKey: string) => {
    setExpandedTabs(prev => ({ ...prev, [tabKey]: !prev[tabKey] }));
  };

  const expandAll = () => {
    setExpandedTabs({
      pending: true,
      approved: true,
      rejected: true,
      drafts: true,
    });
  };

  const collapseAll = () => {
    setExpandedTabs({});
  };

  const renderCollapsibleSection = (key: string, title: string, data: AwardRecord[], description?: string) => {
    const isExpanded = !!expandedTabs[key];

    return (
      <div className="bg-white shadow-lg rounded-xl overflow-hidden mb-4">
        <button 
          onClick={() => handleToggle(key)} 
          className="w-full flex justify-between items-center p-4 bg-slate-50 hover:bg-slate-100 transition-colors border-b border-slate-200 text-left" 
          aria-expanded={isExpanded}
        >
          <div>
            <h3 className="text-lg font-semibold text-slate-700">{title} ({data.length})</h3>
            {description && <p className="text-sm text-red-600 font-medium mt-1">{description}</p>}
          </div>
          <ChevronDownIcon className={`h-6 w-6 text-slate-500 transform transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''} flex-shrink-0 ml-4`} />
        </button>
        {isExpanded && (
           data.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Tên hồ sơ</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Danh hiệu</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Ngày tạo</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Trạng thái</th>
                    <th scope="col" className="relative px-6 py-3">
                      <span className="sr-only">Hành động</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {[...data].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((record) => (
                    <tr key={record.id} className="hover:bg-slate-50 transition-colors duration-200 cursor-pointer" onClick={() => onSelectRecord(record.id)}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-indigo-600 hover:text-indigo-800 text-left">{record.title}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{record.category}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{new Date(record.date).toLocaleDateString('vi-VN')}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColorMap[record.status]}`}>{record.status}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-4">
                          {canEdit(record) && (
                            <button onClick={(e) => { e.stopPropagation(); onEditRecord(record.id); }} className="text-slate-500 hover:text-indigo-600 transition-colors" aria-label="Sửa"><PencilIcon className="h-5 w-5" /></button>
                          )}
                          {canDelete(record) && (
                            <button onClick={(e) => { e.stopPropagation(); onDeleteRecord(record.id); }} className="text-slate-500 hover:text-red-600 transition-colors" aria-label="Xóa"><TrashIcon className="h-5 w-5" /></button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
           ) : (
            <div className="text-center py-8 px-6 text-slate-500">
              Không có hồ sơ nào.
            </div>
           )
        )}
      </div>
    );
  };


  return (
    <div className="animate-fade-in">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
            <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
             <div className="w-full sm:w-auto flex items-center gap-4">
                <div className="relative w-full sm:w-64">
                    <input
                    type="text"
                    placeholder="Tìm kiếm theo tên hồ sơ..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-4 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                    />
                </div>
                {allowAdd && (currentUser.role === UserRole.Staff || currentUser.role === UserRole.Admin) && (
                <button
                    onClick={onAddNew}
                    className="flex-shrink-0 flex items-center gap-2 bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all duration-200"
                >
                    <PlusIcon className="h-5 w-5" />
                    <span>Tạo hồ sơ mới</span>
                </button>
                )}
            </div>
        </div>

        {filteredRecords.length === 0 && !searchTerm ? (
          renderEmptyState()
        ) : (
            <>
              <div className="flex justify-end gap-2 mb-4">
                  <button onClick={expandAll} className="text-sm font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-md transition-colors">Mở rộng tất cả</button>
                  <button onClick={collapseAll} className="text-sm font-medium text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-md transition-colors">Thu gọn tất cả</button>
              </div>
              
              {renderCollapsibleSection('pending', 'Hồ sơ cần duyệt', pendingRecords)}
              {renderCollapsibleSection('approved', 'Hồ sơ đã duyệt', approvedRecords, 'Cập nhật kết quả triển khai để hoàn tất và lưu trữ')}
              {renderCollapsibleSection('rejected', 'Hồ sơ bị từ chối', rejectedRecords)}
              {renderCollapsibleSection('drafts', 'Hồ sơ nháp', draftRecords)}

               {filteredRecords.length === 0 && searchTerm && (
                  <div className="text-center py-16 px-6 bg-white rounded-lg shadow-md">
                      <h2 className="text-2xl font-semibold text-slate-700">Không tìm thấy kết quả</h2>
                      <p className="mt-2 text-slate-500">Không có hồ sơ nào khớp với tìm kiếm của bạn.</p>
                  </div>
              )}
            </>
        )}
    </div>
  );
};

export default RecordList;