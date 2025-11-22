
import React, { useState, useEffect, useRef } from 'react';
import { AwardRecord, Nominee, RecordStatus, AttachedFile, User, UserRole, AwardCategory } from '../types';
import { PlusIcon, TrashIcon, ClipboardDocumentListIcon, DocumentIcon, UsersIcon, ChevronDownIcon, CloudArrowUpIcon } from './icons';

interface RecordFormProps {
  recordToEdit: AwardRecord | null;
  onSave: (record: AwardRecord) => void;
  onCancel: () => void;
  currentUser: User;
  allStaff: Array<{ id: string; name: string; unit: string; }>;
  allCollectives: Array<{ id: string; name: string; }>;
}

const FileInput: React.FC<{
  label: string;
  file: AttachedFile | null;
  onFileChange: (file: AttachedFile | null) => void;
  disabled?: boolean;
}> = ({ label, file, onFileChange, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (selectedFile: File) => {
    if (selectedFile) {
      onFileChange({ name: selectedFile.name, size: selectedFile.size, type: selectedFile.type });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };
  
  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (!disabled && e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleRemoveFile = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    if (inputRef.current) {
        inputRef.current.value = "";
    }
    onFileChange(null);
  }

  return (
    <div>
      <span className="block text-sm font-medium text-slate-700 mb-1">{label}</span>
      {file ? (
        <div className="mt-1 flex items-center justify-between bg-slate-100 p-3 rounded-lg border border-slate-200">
          <div className="flex items-center gap-3 min-w-0">
            <DocumentIcon className="h-6 w-6 text-slate-500 flex-shrink-0" />
            <div className="text-sm min-w-0">
                <p className="text-slate-800 font-medium truncate">{file.name}</p>
                <p className="text-slate-500 text-xs">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
          </div>
          {!disabled && (
            <button type="button" onClick={handleRemoveFile} className="text-slate-500 hover:text-red-600 p-1 rounded-full flex-shrink-0">
              <TrashIcon className="h-5 w-5" />
            </button>
          )}
        </div>
      ) : (
        <label
          htmlFor={`file-upload-${label}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`mt-1 flex flex-col items-center justify-center w-full h-32 px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer bg-white hover:bg-slate-50 transition-colors
          ${isDragging ? 'border-indigo-500 bg-indigo-50' : ''}
          ${disabled ? 'opacity-50 cursor-not-allowed bg-slate-100' : ''}`}
        >
          <div className="space-y-1 text-center">
            <CloudArrowUpIcon className="mx-auto h-10 w-10 text-slate-400" />
            <p className="text-sm text-slate-600">
                <span className="font-semibold text-indigo-600">Nhấn để tải lên</span> hoặc kéo và thả
            </p>
            <p className="text-xs text-slate-500">Hỗ trợ các loại file tài liệu</p>
          </div>
          <input ref={inputRef} id={`file-upload-${label}`} name={`file-upload-${label}`} type="file" className="sr-only" onChange={handleFileChange} disabled={disabled} />
        </label>
      )}
    </div>
  );
};

const SearchableSelect: React.FC<{
    options: Array<{ id: string; name: string; unit?: string }>;
    onSelect: (option: { id: string; name: string; unit?: string }) => void;
    placeholder: string;
    initialValue: string;
    disabled?: boolean;
}> = ({ options, onSelect, placeholder, initialValue, disabled }) => {
    const [searchTerm, setSearchTerm] = useState(initialValue || '');
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setSearchTerm(initialValue || '');
    }, [initialValue]);

    const filteredOptions = options.filter(option =>
        option.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSelect = (option: { id: string; name: string; unit?: string }) => {
        setSearchTerm(option.name);
        setIsOpen(false);
        onSelect(option);
    };
  
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [wrapperRef]);

    return (
        <div className="relative" ref={wrapperRef}>
            <input
                type="text"
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm placeholder-slate-400 shadow-sm transition-all focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 disabled:bg-slate-50 disabled:text-slate-500 disabled:border-slate-200"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => setIsOpen(true)}
                placeholder={placeholder}
                disabled={disabled}
            />
            {isOpen && !disabled && (
                <ul className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                    {filteredOptions.length > 0 ? filteredOptions.map(option => (
                        <li
                            key={option.id}
                            className="relative cursor-pointer select-none py-2 px-4 text-slate-700 hover:bg-indigo-100 hover:text-indigo-900"
                            onClick={() => handleSelect(option)}
                        >
                            {option.name}
                        </li>
                    )) : <li className="px-4 py-2 text-slate-500">Không tìm thấy kết quả</li>}
                </ul>
            )}
        </div>
    );
};


const RecordForm: React.FC<RecordFormProps> = ({ recordToEdit, onSave, onCancel, currentUser, allStaff, allCollectives }) => {
  const [formData, setFormData] = useState<AwardRecord>(
    recordToEdit || {
      id: '',
      title: '',
      category: AwardCategory.LaoDongTienTien,
      date: new Date().toISOString().split('T')[0],
      proposingUnit: currentUser.unit,
      creatorId: currentUser.id,
      status: RecordStatus.Draft,
      submissionForm: null,
      meetingMinutes: null,
      nominees: [],
      achievementReport: null,
      otherDocuments: [],
    }
  );
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  const inputBaseStyle = "block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm placeholder-slate-400 shadow-sm transition-all focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 disabled:bg-slate-50 disabled:text-slate-500 disabled:border-slate-200";

  const isReadOnly = recordToEdit ? recordToEdit.status !== RecordStatus.Draft && currentUser.role !== UserRole.Admin : false;

  useEffect(() => {
    if (recordToEdit) {
      const updatedRecord = {
        ...recordToEdit,
        nominees: recordToEdit.nominees.map(n => ({...n, type: n.type || 'individual'}))
      };
      setFormData(updatedRecord);
       setExpandedSections({ generalInfo: true }); // Mở mục đầu tiên khi chỉnh sửa
    }
  }, [recordToEdit]);

   const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (fieldName: keyof AwardRecord, file: AttachedFile | null) => {
    setFormData(prev => ({ ...prev, [fieldName]: file }));
  };
  
  const handleMultipleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if(e.target.files) {
      const files = Array.from(e.target.files).map((f: File) => ({ name: f.name, size: f.size, type: f.type }));
      setFormData(prev => ({ ...prev, otherDocuments: [...prev.otherDocuments, ...files] }));
    }
  }

  const handleRemoveOtherDoc = (index: number) => {
    setFormData(prev => ({
        ...prev,
        otherDocuments: prev.otherDocuments.filter((_, i) => i !== index)
    }));
  }

  const addNominee = (type: 'individual' | 'collective') => {
    setFormData(prev => ({
      ...prev,
      nominees: [...prev.nominees, { id: `nominee-${Date.now()}`, name: '', unit: '', achievementSummary: '', type }],
    }));
  };
  
  const handleNomineeSelection = (index: number, selected: { id: string; name: string; unit?: string }) => {
    const newNominees = [...formData.nominees];
    newNominees[index] = {
      ...newNominees[index],
      name: selected.name,
      unit: selected.unit || selected.name,
    };
    setFormData(prev => ({ ...prev, nominees: newNominees }));
  };

  const handleNomineeSummaryChange = (index: number, value: string) => {
    const newNominees = [...formData.nominees];
    newNominees[index].achievementSummary = value;
    setFormData(prev => ({ ...prev, nominees: newNominees }));
  };

  const removeNominee = (index: number) => {
    setFormData(prev => ({ ...prev, nominees: prev.nominees.filter((_, i) => i !== index) }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...formData, id: formData.id || `record-${Date.now()}` });
  };
  
  const isGeneralInfoExpanded = !!expandedSections.generalInfo;
  const isAttachmentsExpanded = !!expandedSections.attachments;
  const isNomineesExpanded = !!expandedSections.nominees;


  return (
    <form onSubmit={handleSubmit} className="space-y-8 animate-fade-in">
      <fieldset disabled={isReadOnly} className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">
            {recordToEdit ? 'Chỉnh sửa Hồ sơ' : 'Tạo Hồ sơ mới'}
          </h2>
           <p className="mt-1 text-slate-500">
            {recordToEdit ? 'Cập nhật thông tin chi tiết cho hồ sơ khen thưởng.' : 'Điền thông tin dưới đây để tạo một hồ sơ khen thưởng mới.'}
          </p>
          {isReadOnly && <p className="mt-4 p-3 bg-yellow-100 text-yellow-800 rounded-md text-sm border border-yellow-200">Hồ sơ này đã được trình và không thể chỉnh sửa.</p>}
        </div>

        {/* Card 1: General Info */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300">
            <button type="button" onClick={() => toggleSection('generalInfo')} className="w-full flex items-center justify-between p-6 text-left" aria-expanded={isGeneralInfoExpanded}>
                <div className="flex items-center gap-3">
                    <DocumentIcon className="h-6 w-6 text-indigo-600"/>
                    <h3 className="text-lg font-semibold text-slate-800">Thông tin chung</h3>
                </div>
                <ChevronDownIcon className={`h-5 w-5 text-slate-500 transform transition-transform ${isGeneralInfoExpanded ? 'rotate-180' : ''}`} />
            </button>
            <div className={`transition-all duration-500 ease-in-out ${isGeneralInfoExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="px-6 pb-6">
                    <div className="border-t border-slate-200 pt-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label htmlFor="title" className="block text-sm font-medium text-slate-700">Tên hồ sơ / Tên phong trào thi đua</label>
                                <input type="text" name="title" id="title" value={formData.title} onChange={handleChange} required className={`mt-1 ${inputBaseStyle}`} />
                            </div>
                            <div>
                                <label htmlFor="category" className="block text-sm font-medium text-slate-700">Danh hiệu / Hình thức khen thưởng</label>
                                <select id="category" name="category" value={formData.category} onChange={handleChange} className={`mt-1 ${inputBaseStyle}`}>
                                {Object.values(AwardCategory).map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="proposingUnit" className="block text-sm font-medium text-slate-700">Đơn vị trình</label>
                                <input type="text" name="proposingUnit" id="proposingUnit" value={formData.proposingUnit} onChange={handleChange} required className={`mt-1 ${inputBaseStyle}`} readOnly />
                            </div>
                            <div>
                                <label htmlFor="date" className="block text-sm font-medium text-slate-700">Ngày tạo</label>
                                <input type="date" name="date" id="date" value={formData.date} onChange={handleChange} required className={`mt-1 ${inputBaseStyle}`} />
                            </div>
                            <div>
                                <label htmlFor="status" className="block text-sm font-medium text-slate-700">Trạng thái</label>
                                <select id="status" name="status" value={formData.status} onChange={handleChange} className={`mt-1 ${inputBaseStyle}`} disabled={currentUser.role !== UserRole.Admin}>
                                {Object.values(RecordStatus).map(status => (
                                    <option key={status} value={status}>{status}</option>
                                ))}
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Card 2: Attachments */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300">
             <button type="button" onClick={() => toggleSection('attachments')} className="w-full flex items-center justify-between p-6 text-left" aria-expanded={isAttachmentsExpanded}>
                <div className="flex items-center gap-3">
                    <ClipboardDocumentListIcon className="h-6 w-6 text-indigo-600"/>
                    <h3 className="text-lg font-semibold text-slate-800">Tài liệu đính kèm</h3>
                </div>
                <ChevronDownIcon className={`h-5 w-5 text-slate-500 transform transition-transform ${isAttachmentsExpanded ? 'rotate-180' : ''}`} />
            </button>
            <div className={`transition-all duration-500 ease-in-out ${isAttachmentsExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                 <div className="px-6 pb-6">
                    <div className="border-t border-slate-200 pt-6 space-y-6">
                        <div>
                            <h4 className="font-semibold text-slate-600 mb-2">Tài liệu bắt buộc</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FileInput label="Tờ trình" file={formData.submissionForm} onFileChange={(f) => handleFileChange('submissionForm', f)} disabled={isReadOnly} />
                                <FileInput label="Báo cáo thành tích" file={formData.achievementReport} onFileChange={(f) => handleFileChange('achievementReport', f)} disabled={isReadOnly} />
                            </div>
                        </div>
                        <div>
                            <h4 className="font-semibold text-slate-600">Tài liệu khác (nếu có)</h4>
                            <div className="mt-2">
                                <label htmlFor="multi-file-upload" className={`inline-flex items-center gap-2 bg-white text-slate-700 font-semibold py-2 px-4 rounded-lg shadow-sm border border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                    <PlusIcon className="h-5 w-5" />
                                    <span>Chọn file</span>
                                    <input id="multi-file-upload" type="file" multiple onChange={handleMultipleFilesChange} disabled={isReadOnly} className="sr-only"/>
                                </label>
                            </div>
                            <div className="mt-3 space-y-2">
                                {formData.otherDocuments.map((doc, index) => (
                                    <div key={index} className="flex items-center justify-between bg-slate-100 p-2 rounded-md border border-slate-200">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <DocumentIcon className="h-5 w-5 text-slate-500 flex-shrink-0" />
                                            <span className="text-sm text-slate-800 truncate">{doc.name}</span>
                                        </div>
                                        {!isReadOnly && <button type="button" onClick={() => handleRemoveOtherDoc(index)} className="text-slate-500 hover:text-red-600"><TrashIcon className="h-4 w-4" /></button>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        {/* Card 3: Nominees */}
         <div className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300">
            <button type="button" onClick={() => toggleSection('nominees')} className="w-full flex items-center justify-between p-6 text-left" aria-expanded={isNomineesExpanded}>
                <div className="flex items-center gap-3">
                    <UsersIcon className="h-6 w-6 text-indigo-600"/>
                    <h3 className="text-lg font-semibold text-slate-800">Đối tượng đề nghị Khen thưởng</h3>
                </div>
                 <ChevronDownIcon className={`h-5 w-5 text-slate-500 transform transition-transform ${isNomineesExpanded ? 'rotate-180' : ''}`} />
            </button>
            <div className={`transition-all duration-500 ease-in-out ${isNomineesExpanded ? 'max-h-full opacity-100' : 'max-h-0 opacity-0'}`}>
                 <div className="px-6 pb-6">
                    <div className="border-t border-slate-200 pt-6">
                        {!isReadOnly && (
                            <div className="flex justify-end mb-4 gap-2">
                                <button type="button" onClick={() => addNominee('individual')} className="flex items-center gap-1 text-sm bg-indigo-600 text-white font-semibold py-2 px-3 rounded-lg shadow-sm hover:bg-indigo-700 transition-colors">
                                    <PlusIcon className="h-4 w-4" /> Thêm cá nhân
                                </button>
                                <button type="button" onClick={() => addNominee('collective')} className="flex items-center gap-1 text-sm bg-sky-600 text-white font-semibold py-2 px-3 rounded-lg shadow-sm hover:bg-sky-700 transition-colors">
                                    <PlusIcon className="h-4 w-4" /> Thêm tập thể
                                </button>
                            </div>
                        )}
                        <div className="space-y-4">
                            {formData.nominees.length > 0 ? formData.nominees.map((nominee, index) => {
                                const type = nominee.type || 'individual';
                                return (
                                <div key={nominee.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-lg relative bg-slate-50 border-slate-200">
                                    {!isReadOnly && <button type="button" onClick={() => removeNominee(index)} className="absolute top-2 right-2 text-slate-400 hover:text-red-500"><TrashIcon className="h-4 w-4" /></button>}
                                    {type === 'individual' ? (
                                        <SearchableSelect
                                            options={allStaff}
                                            onSelect={(selected) => handleNomineeSelection(index, selected)}
                                            placeholder="Tìm và chọn cá nhân"
                                            initialValue={nominee.name}
                                            disabled={isReadOnly}
                                        />
                                    ) : (
                                        <SearchableSelect
                                            options={allCollectives}
                                            onSelect={(selected) => handleNomineeSelection(index, selected)}
                                            placeholder="Tìm và chọn tập thể"
                                            initialValue={nominee.name}
                                            disabled={isReadOnly}
                                        />
                                    )}

                                    <input type="text" placeholder="Đơn vị" value={nominee.unit} className={`${inputBaseStyle} bg-slate-100 cursor-not-allowed`} readOnly />
                                    <textarea placeholder="Tóm tắt thành tích" value={nominee.achievementSummary} onChange={(e) => handleNomineeSummaryChange(index, e.target.value)} className={`md:col-span-3 ${inputBaseStyle}`} rows={2} required disabled={isReadOnly}/>
                                </div>
                            )}) : (
                                <div className="text-center py-8 text-slate-500 bg-slate-50 rounded-lg">
                                    <UsersIcon className="mx-auto h-12 w-12 text-slate-400" />
                                    <p className="mt-2 font-semibold">Chưa có đối tượng nào</p>
                                    <p className="text-sm">Hãy nhấn nút "Thêm cá nhân" hoặc "Thêm tập thể" để bắt đầu.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div className="flex justify-end gap-4 pt-6 border-t mt-2">
          <button type="button" onClick={onCancel} className="bg-white py-2 px-4 border border-slate-300 rounded-md shadow-sm text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">Hủy bỏ</button>
          {!isReadOnly && <button type="submit" className="bg-indigo-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">Lưu hồ sơ</button>}
        </div>
      </fieldset>
    </form>
  );
};

export default RecordForm;