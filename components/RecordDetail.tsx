import React, { useState } from 'react';
import { AwardRecord, Nominee, AttachedFile, User, UserRole, RecordStatus } from '../types';
import { ArrowLeftIcon, PencilIcon, TrashIcon, DocumentIcon, UsersIcon, CheckBadgeIcon, XCircleIcon, ArchiveBoxIcon, ClipboardDocumentCheckIcon, ChevronDownIcon, ClipboardDocumentListIcon, EyeIcon, ArrowDownTrayIcon } from './icons';

interface RecordDetailProps {
  record: AwardRecord;
  currentUser: User;
  onBack: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: RecordStatus) => void;
  onDecision: (id: string, newStatus: RecordStatus.Approved | RecordStatus.Rejected, reviewNotes: string, meetingMinutes: AttachedFile | null) => void;
  onUploadDecisionDocument: (id: string, file: AttachedFile) => void;
}

const statusColorMap: { [key: string]: string } = {
  [RecordStatus.Draft]: 'border-slate-500 text-slate-500 bg-slate-100',
  [RecordStatus.Submitted]: 'border-blue-500 text-blue-500 bg-blue-100',
  [RecordStatus.Approved]: 'border-green-500 text-green-500 bg-green-100',
  [RecordStatus.Rejected]: 'border-red-500 text-red-500 bg-red-100',
  [RecordStatus.Archived]: 'border-gray-500 text-gray-500 bg-gray-100'
};

const statusBadgeColorMap: { [key in RecordStatus]: string } = {
  [RecordStatus.Draft]: 'bg-slate-600 text-white',
  [RecordStatus.Submitted]: 'bg-blue-600 text-white',
  [RecordStatus.Approved]: 'bg-green-600 text-white',
  [RecordStatus.Rejected]: 'bg-red-600 text-white',
  [RecordStatus.Archived]: 'bg-gray-500 text-white',
};

const ConfirmationModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: React.ReactNode;
  confirmText?: string;
  variant?: 'primary' | 'danger' | 'default' | 'blue';
}> = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Xác nhận', variant = 'primary' }) => {
  if (!isOpen) return null;

  const buttonClasses = {
      primary: 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500',
      danger: 'bg-red-600 hover:bg-red-700 focus:ring-red-500',
      default: 'bg-slate-600 hover:bg-slate-700 focus:ring-slate-500',
      blue: 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500',
  };
  
  const confirmButtonClass = buttonClasses[variant] || buttonClasses.primary;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4 transition-opacity duration-300 animate-fade-in" aria-modal="true" role="dialog" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md transform transition-all duration-300" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-bold text-slate-800">{title}</h3>
        <p className="mt-2 text-sm text-slate-600">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="bg-white py-2 px-4 border border-slate-300 rounded-md shadow-sm text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
            Hủy
          </button>
          <button type="button" onClick={onConfirm} className={`py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${confirmButtonClass} focus:outline-none focus:ring-2 focus:ring-offset-2`}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

const FileChip: React.FC<{ file: AttachedFile, noMargin?: boolean }> = ({ file, noMargin }) => (
    <div className={`${noMargin ? '' : 'mt-2'} flex items-center gap-2 text-sm text-slate-600 bg-white p-2 rounded-lg border border-slate-300 shadow-sm`}>
        <DocumentIcon className="h-5 w-5 text-slate-400 flex-shrink-0" />
        <div className="min-w-0 flex-1">
            <p className="font-medium text-slate-800 truncate" title={file.name}>{file.name}</p>
            <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(2)} KB</p>
        </div>
        <div className="flex-shrink-0 flex items-center gap-2">
             <button 
                type="button" 
                title="Xem" 
                className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-100 hover:bg-indigo-200 rounded-full px-3 py-1.5 transition-colors"
             >
                <EyeIcon className="h-4 w-4" />
                <span>Xem</span>
             </button>
             <button 
                type="button" 
                title="Tải xuống" 
                className="flex items-center gap-1.5 text-xs font-semibold text-green-700 bg-green-100 hover:bg-green-200 rounded-full px-3 py-1.5 transition-colors"
             >
                <ArrowDownTrayIcon className="h-4 w-4" />
                <span>Tải xuống</span>
             </button>
        </div>
    </div>
);

const DocumentItem: React.FC<{ title: string; file: AttachedFile | null }> = ({ title, file }) => (
    <div className="bg-slate-50 rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
        <div className="p-4 border-b border-slate-200">
             <h4 className="font-bold text-base text-slate-800">{title}</h4>
        </div>
        <div className="p-4 flex-grow flex flex-col justify-center">
            {file ? (
                <FileChip file={file} noMargin />
            ) : (
                <div className="flex items-center justify-center text-sm text-slate-400 italic p-2 rounded-lg border-2 border-dashed border-slate-300 h-full min-h-[60px]">
                     Chưa có file
                </div>
            )}
        </div>
    </div>
);

const CouncilDecisionForm: React.FC<{ record: AwardRecord; onDecision: RecordDetailProps['onDecision'] }> = ({ record, onDecision }) => {
    const [reviewNotes, setReviewNotes] = useState('');
    const [meetingMinutes, setMeetingMinutes] = useState<AttachedFile | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const f = e.target.files[0];
            setMeetingMinutes({ name: f.name, size: f.size, type: f.type });
        } else {
            setMeetingMinutes(null);
        }
    };

    const handleSubmitDecision = (newStatus: RecordStatus.Approved | RecordStatus.Rejected) => {
        if (!reviewNotes.trim()) {
            alert('Vui lòng nhập ghi chú xét duyệt.');
            return;
        }
        onDecision(record.id, newStatus, reviewNotes, meetingMinutes);
    };

    return (
        <div className="mt-8 bg-white p-6 rounded-xl shadow-lg">
            <h3 className="flex items-center gap-3 text-lg font-semibold text-slate-800 border-b pb-4 mb-6">
                <ClipboardDocumentCheckIcon className="h-6 w-6 text-indigo-600"/>
                Xét duyệt của Hội đồng
            </h3>
            <div className="space-y-4">
                <div>
                    <label htmlFor="reviewNotes" className="block text-sm font-medium text-slate-700 mb-1">Ghi chú / Ý kiến</label>
                    <textarea 
                        id="reviewNotes" 
                        rows={4}
                        value={reviewNotes}
                        onChange={(e) => setReviewNotes(e.target.value)}
                        className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm placeholder-slate-400 shadow-sm transition-all focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                        placeholder="Nhập ý kiến của hội đồng, lý do duyệt/từ chối..."
                    />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Biên bản họp Hội đồng (nếu có)</label>
                    <div className="flex items-center gap-4">
                      <label htmlFor="minutes-file-upload" className="cursor-pointer bg-indigo-100 text-indigo-700 font-semibold py-2 px-4 rounded-full hover:bg-indigo-200 transition-colors text-sm whitespace-nowrap">
                        Chọn tệp
                      </label>
                      <input id="minutes-file-upload" type="file" onChange={handleFileChange} className="hidden" />
                      <span className="text-sm text-slate-600 truncate" title={meetingMinutes?.name}>
                        {meetingMinutes ? meetingMinutes.name : 'Chưa có tệp nào được chọn'}
                      </span>
                    </div>
                 </div>
                <div className="flex justify-end gap-4 pt-4 border-t border-slate-200">
                    <button onClick={() => handleSubmitDecision(RecordStatus.Rejected)} className="flex items-center gap-2 bg-red-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-red-700">
                        <XCircleIcon className="h-5 w-5" /> Từ chối
                    </button>
                    <button onClick={() => handleSubmitDecision(RecordStatus.Approved)} className="flex items-center gap-2 bg-green-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-green-700">
                        <CheckBadgeIcon className="h-5 w-5" /> Duyệt
                    </button>
                </div>
            </div>
        </div>
    )
}

const FinalizeForm: React.FC<{ record: AwardRecord; onUpload: (file: AttachedFile) => void }> = ({ record, onUpload }) => {
  const [decisionDocument, setDecisionDocument] = useState<AttachedFile | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const f = e.target.files[0];
      setDecisionDocument({ name: f.name, size: f.size, type: f.type });
    } else {
      setDecisionDocument(null);
    }
  };
  
  const handleSubmit = () => {
    if (decisionDocument) {
      onUpload(decisionDocument);
      setDecisionDocument(null);
    } else {
      alert('Vui lòng chọn file Quyết định Khen thưởng.');
    }
  };

  return (
     <div className="mt-8 bg-green-50 p-6 rounded-xl shadow-xl border-l-4 border-green-500">
      <h3 className="flex items-center gap-3 text-lg font-semibold text-slate-800 border-b border-green-200 pb-4 mb-6">
        <CheckBadgeIcon className="h-6 w-6 text-green-600"/>
        Hoàn tất Hồ sơ
      </h3>
      <p className="text-sm text-green-800 mb-4 -mt-4">Tải lên Quyết định Khen thưởng chính thức để hoàn tất và chuẩn bị lưu trữ hồ sơ.</p>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">File Quyết định Khen thưởng</label>
          <div className="flex items-center gap-4">
            <label htmlFor="decision-file-upload" className="cursor-pointer bg-green-200 text-green-800 font-semibold py-2 px-4 rounded-full hover:bg-green-300 transition-colors text-sm whitespace-nowrap">
              Chọn tệp
            </label>
            <input id="decision-file-upload" type="file" onChange={handleFileChange} className="hidden" />
            <span className="text-sm text-slate-600 truncate" title={decisionDocument?.name}>
              {decisionDocument ? decisionDocument.name : 'Chưa có tệp nào được chọn'}
            </span>
          </div>
        </div>
        <div className="flex justify-end pt-4 border-t border-green-200">
          <button onClick={handleSubmit} className="flex items-center gap-2 bg-green-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-green-700">
            <CheckBadgeIcon className="h-5 w-5" /> Tải lên và Hoàn tất
          </button>
        </div>
      </div>
    </div>
  );
}

const RecordDetail: React.FC<RecordDetailProps> = ({ record, onBack, onEdit, onDelete, onStatusChange, onDecision, onUploadDecisionDocument, currentUser }) => {
  
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>(() => ({
    // Automatically expand the review section if the record is rejected
    review: record.status === RecordStatus.Rejected,
  }));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalProps, setModalProps] = useState({
      title: '',
      message: '',
      onConfirm: () => {},
      confirmText: '',
      variant: 'primary' as 'primary' | 'danger' | 'default' | 'blue',
  });

  const showConfirmation = (config: typeof modalProps) => {
      setModalProps(config);
      setIsModalOpen(true);
  }
  
  const hideConfirmation = () => {
      setIsModalOpen(false);
  }

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleSubmitForApproval = () => {
    showConfirmation({
        title: 'Xác nhận Gửi duyệt',
        message: 'Bạn có chắc chắn muốn gửi duyệt hồ sơ này không? Sau khi gửi, bạn sẽ không thể chỉnh sửa.',
        onConfirm: () => {
            onStatusChange(record.id, RecordStatus.Submitted);
            hideConfirmation();
        },
        confirmText: 'Gửi duyệt',
        variant: 'blue',
    });
  };

  const handleArchive = () => {
     showConfirmation({
        title: 'Xác nhận Lưu trữ',
        message: 'Bạn có chắc chắn muốn lưu trữ hồ sơ này không?',
        onConfirm: () => {
            onStatusChange(record.id, RecordStatus.Archived);
            hideConfirmation();
        },
        confirmText: 'Lưu trữ',
        variant: 'default',
    });
  };

  const canEdit = currentUser.role === UserRole.Admin || (currentUser.role === UserRole.Staff && record.creatorId === currentUser.id && record.status === RecordStatus.Draft);
  const canDelete = currentUser.role === UserRole.Admin || (currentUser.role === UserRole.Staff && record.creatorId === currentUser.id && record.status === RecordStatus.Draft);
  const canDecide = (currentUser.role === UserRole.Admin || currentUser.role === UserRole.Council) && record.status === RecordStatus.Submitted;
  const canSubmit = currentUser.role === UserRole.Staff && record.creatorId === currentUser.id && record.status === RecordStatus.Draft;
  const canArchive = currentUser.role === UserRole.Admin && record.status === RecordStatus.Approved;
  const canFinalize = (currentUser.role === UserRole.Admin || (currentUser.role === UserRole.Staff && record.creatorId === currentUser.id)) && record.status === RecordStatus.Approved;

  const attachmentCount = [
    record.submissionForm,
    record.achievementReport,
    record.meetingMinutes,
    record.decisionDocument,
    ...record.otherDocuments
  ].filter(Boolean).length;
  
  const isGeneralInfoExpanded = !!expandedSections.generalInfo;
  const isNomineesExpanded = !!expandedSections.nominees;
  const isAttachmentsExpanded = !!expandedSections.attachments;
  const isReviewExpanded = !!expandedSections.review;

  const getReviewIcon = () => {
    switch (record.status) {
        case RecordStatus.Rejected:
            return <XCircleIcon className="h-6 w-6 text-red-600" />;
        case RecordStatus.Approved:
        case RecordStatus.Archived:
            return <CheckBadgeIcon className="h-6 w-6 text-green-600" />;
        default:
            return <ClipboardDocumentCheckIcon className="h-6 w-6 text-indigo-600" />;
    }
  };

  const reviewBoxClasses = 
    record.status === RecordStatus.Rejected ? "p-4 bg-red-50 rounded-lg border border-red-200" :
    (record.status === RecordStatus.Approved || record.status === RecordStatus.Archived) ? "p-4 bg-green-50 rounded-lg border border-green-200" :
    "p-4 bg-slate-50 rounded-lg border border-slate-200";

  const reviewTitleClasses = 
    record.status === RecordStatus.Rejected ? "font-semibold text-red-800" :
    (record.status === RecordStatus.Approved || record.status === RecordStatus.Archived) ? "font-semibold text-green-800" :
    "font-semibold text-slate-800";

  const reviewTitleText = record.status === RecordStatus.Rejected ? 'Lý do từ chối:' : 'Ghi chú của Hội đồng:';

  return (
    <>
      <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg animate-fade-in">
        <div className="mb-4">
            <button onClick={onBack} className="flex items-center gap-2 text-sm text-slate-600 hover:text-indigo-600 mb-4">
                <ArrowLeftIcon className="h-5 w-5" />
                <span>Quay lại danh sách</span>
            </button>
            <div className="mt-2">
                <h2 className="text-3xl font-bold text-slate-800 flex-1 min-w-0">{record.title}</h2>
            </div>
        </div>

        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm">
            <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-blue-900">Trạng thái:</span>
                <span className={`px-4 py-1.5 text-sm font-semibold rounded-full whitespace-nowrap ${statusBadgeColorMap[record.status]}`}>
                    {record.status}
                </span>
            </div>
            <div className="flex items-center gap-2">
                {canEdit && <button onClick={() => onEdit(record.id)} className="p-2 text-slate-500 bg-white border border-slate-300 hover:bg-slate-100 rounded-full transition-colors" title="Sửa"><PencilIcon className="h-5 w-5" /></button>}
                {canDelete && <button onClick={() => onDelete(record.id)} className="p-2 text-slate-500 bg-white border border-slate-300 hover:bg-slate-100 rounded-full transition-colors" title="Xoá"><TrashIcon className="h-5 w-5" /></button>}
                {canSubmit && <button onClick={handleSubmitForApproval} className="bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-blue-700 whitespace-nowrap">Gửi duyệt</button>}
                {canArchive && <button onClick={handleArchive} className="flex items-center gap-2 bg-slate-600 text-white font-semibold py-2 px-3 rounded-lg hover:bg-slate-700 text-sm whitespace-nowrap"><ArchiveBoxIcon className="h-4 w-4" /> Lưu trữ</button>}
            </div>
        </div>


        <div className="space-y-4">
          {/* General Info Section */}
          <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden transition-all duration-300">
              <button type="button" onClick={() => toggleSection('generalInfo')} className="w-full flex items-center justify-between p-5 text-left" aria-expanded={isGeneralInfoExpanded}>
                  <div className="flex items-center gap-3">
                      <DocumentIcon className="h-6 w-6 text-indigo-600"/>
                      <h3 className="text-lg font-semibold text-slate-800">Thông tin chung</h3>
                  </div>
                  <ChevronDownIcon className={`h-5 w-5 text-slate-500 transform transition-transform ${isGeneralInfoExpanded ? 'rotate-180' : ''}`} />
              </button>
              <div className={`transition-all duration-500 ease-in-out ${isGeneralInfoExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                  <div className="px-5 pb-5">
                      <div className="border-t border-slate-200 pt-5">
                          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
                              <div>
                                  <dt className="text-slate-500">Danh hiệu</dt>
                                  <dd className="mt-1 font-semibold text-slate-800">{record.category}</dd>
                              </div>
                              <div>
                                  <dt className="text-slate-500">Đơn vị trình</dt>
                                  <dd className="mt-1 font-semibold text-slate-800">{record.proposingUnit}</dd>
                              </div>
                              <div>
                                  <dt className="text-slate-500">Ngày tạo</dt>
                                  <dd className="mt-1 font-semibold text-slate-800">{new Date(record.date).toLocaleDateString('vi-VN')}</dd>
                              </div>
                              <div>
                                  <dt className="text-slate-500">Trạng thái</dt>
                                  <dd className="mt-1">
                                      <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${statusColorMap[record.status]}`}>{record.status}</span>
                                  </dd>
                              </div>
                          </dl>
                      </div>
                  </div>
              </div>
          </div>
          
          {/* Nominees Section */}
          <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden transition-all duration-300">
              <button type="button" onClick={() => toggleSection('nominees')} className="w-full flex items-center justify-between p-5 text-left" aria-expanded={isNomineesExpanded}>
                  <div className="flex items-center gap-3">
                      <UsersIcon className="h-6 w-6 text-indigo-600"/>
                      <h3 className="text-lg font-semibold text-slate-800">Danh sách đề nghị khen thưởng ({record.nominees.length})</h3>
                  </div>
                  <ChevronDownIcon className={`h-5 w-5 text-slate-500 transform transition-transform ${isNomineesExpanded ? 'rotate-180' : ''}`} />
              </button>
              <div className={`transition-all duration-500 ease-in-out ${isNomineesExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                  <div className="px-5 pb-5">
                      <div className="border-t border-slate-200 pt-5">
                        {record.nominees.length > 0 ? (
                          <div className="space-y-4">
                            {record.nominees.map((nominee: Nominee) => (
                              <div key={nominee.id} className="p-4 border rounded-lg bg-slate-50">
                                <p className="font-bold text-slate-800">{nominee.name}</p>
                                <p className="text-sm text-slate-600">Đơn vị: {nominee.unit}</p>
                                <p className="text-sm text-slate-500 mt-2">Thành tích: {nominee.achievementSummary}</p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-slate-400 text-center py-4">Chưa có cá nhân/tập thể nào được đề nghị.</p>
                        )}
                      </div>
                  </div>
              </div>
          </div>

          {/* Attachments Section */}
          <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden transition-all duration-300">
              <button type="button" onClick={() => toggleSection('attachments')} className="w-full flex items-center justify-between p-5 text-left" aria-expanded={isAttachmentsExpanded}>
                  <div className="flex items-center gap-3">
                      <ClipboardDocumentListIcon className="h-6 w-6 text-indigo-600"/>
                      <h3 className="text-lg font-semibold text-slate-800">Tài liệu đính kèm ({attachmentCount})</h3>
                  </div>
                  <ChevronDownIcon className={`h-5 w-5 text-slate-500 transform transition-transform ${isAttachmentsExpanded ? 'rotate-180' : ''}`} />
              </button>
              <div className={`transition-all duration-500 ease-in-out ${isAttachmentsExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                  <div className="px-5 pb-5">
                      <div className="border-t border-slate-200 pt-5">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <DocumentItem title="Tờ trình" file={record.submissionForm} />
                              <DocumentItem title="Báo cáo thành tích" file={record.achievementReport} />
                              <DocumentItem title="Biên bản họp Hội đồng Thi Đua Khen Thưởng" file={record.meetingMinutes} />
                              <DocumentItem title="Quyết định Khen thưởng" file={record.decisionDocument} />

                              <div className="md:col-span-2 bg-slate-50 rounded-xl shadow-sm border border-slate-200">
                                  <div className="p-4 border-b border-slate-200">
                                      <h4 className="font-bold text-base text-slate-800">Tài liệu khác</h4>
                                  </div>
                                  <div className="p-4">
                                      {record.otherDocuments.length > 0 ? (
                                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                              {record.otherDocuments.map((doc, index) => (
                                                  <FileChip key={index} file={doc} noMargin />
                                              ))}
                                          </div>
                                      ) : (
                                          <div className="flex items-center justify-center text-sm text-slate-400 italic p-2 rounded-lg border-2 border-dashed border-slate-300 min-h-[60px]">
                                              Không có
                                          </div>
                                      )}
                                  </div>
                              </div>
                          </div>
                      </div>
                  </div>
              </div>
          </div>

          {/* Review Section */}
          {record.reviewNotes && (
            <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden transition-all duration-300">
                <button type="button" onClick={() => toggleSection('review')} className="w-full flex items-center justify-between p-5 text-left" aria-expanded={isReviewExpanded}>
                    <div className="flex items-center gap-3">
                        {getReviewIcon()}
                        <h3 className="text-lg font-semibold text-slate-800">Kết quả xét duyệt của Hội đồng</h3>
                    </div>
                    <ChevronDownIcon className={`h-5 w-5 text-slate-500 transform transition-transform ${isReviewExpanded ? 'rotate-180' : ''}`} />
                </button>
                <div className={`transition-all duration-500 ease-in-out ${isReviewExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                    <div className="px-5 pb-5">
                        <div className="border-t border-slate-200 pt-5">
                            <div className={reviewBoxClasses}>
                                <h4 className={reviewTitleClasses}>{reviewTitleText}</h4>
                                <p className="text-sm text-slate-600 mt-2 whitespace-pre-wrap">{record.reviewNotes}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
          )}
        </div>

        {canDecide && <CouncilDecisionForm record={record} onDecision={onDecision} />}
        {canFinalize && !record.decisionDocument && <FinalizeForm record={record} onUpload={(file) => onUploadDecisionDocument(record.id, file)} />}
      </div>
      <ConfirmationModal 
        isOpen={isModalOpen}
        onClose={hideConfirmation}
        {...modalProps}
      />
    </>
  );
};

export default RecordDetail;