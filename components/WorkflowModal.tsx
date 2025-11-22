import React from 'react';
import { View } from '../types';
import { ArrowLeftIcon } from './icons';

interface WorkflowPageProps {
  onNavigate: (view: View) => void;
  onBack: () => void;
}

const steps = [
  {
    step: 1,
    title: 'Khởi tạo & Lập hồ sơ',
    description: 'Cán bộ phụ trách tạo hồ sơ mới, điền thông tin và đính kèm các văn bản cần thiết (tờ trình, báo cáo thành tích).',
    actor: 'Cán bộ',
    actionText: 'Tạo hồ sơ mới',
    targetView: 'form',
  },
  {
    step: 2,
    title: 'Trình duyệt Hồ sơ',
    description: 'Sau khi hoàn tất, Cán bộ vào trang "Quản lý Hồ sơ", mở hồ sơ ở trạng thái "Bản nháp" và chọn "Gửi duyệt" để gửi lên Hội đồng.',
    actor: 'Cán bộ',
    actionText: 'Tới trang Quản lý hồ sơ',
    targetView: 'records',
  },
  {
    step: 3,
    title: 'Hội đồng Xét duyệt',
    description: 'Hội đồng xem xét các hồ sơ có trạng thái "Chờ duyệt". Mở hồ sơ để xem chi tiết, ghi chú và ra quyết định "Duyệt" hoặc "Từ chối".',
    actor: 'Hội đồng Thi Đua Khen Thưởng',
    actionText: 'Xem hồ sơ cần duyệt',
    targetView: 'records',
  },
  {
    step: 4,
    title: 'Hoàn tất & Cập nhật',
    description: 'Với hồ sơ đã được duyệt, Quản trị viên hoặc Cán bộ phụ trách sẽ vào trang chi tiết, tìm mục "Hoàn tất Hồ sơ" và tải lên Quyết định Khen thưởng chính thức để hoàn tất quy trình.',
    actor: 'Quản trị viên / Cán bộ',
    actionText: 'Đến trang Quản lý',
    targetView: 'records',
  },
  {
    step: 5,
    title: 'Lưu trữ Hồ sơ',
    description: 'Quản trị viên vào chi tiết hồ sơ đã được duyệt và hoàn tất, sau đó chọn chức năng "Lưu trữ" để chuyển hồ sơ vào kho lưu trữ điện tử.',
    actor: 'Quản trị viên',
    actionText: 'Đến trang Lưu trữ',
    targetView: 'archive',
  },
  {
    step: 6,
    title: 'Tra cứu & Tham khảo',
    description: 'Các hồ sơ đã lưu trữ có thể được tìm kiếm và xem lại để làm cơ sở cho các kỳ thi đua sau.',
    actor: 'Tất cả người dùng',
    actionText: 'Xem hồ sơ lưu trữ',
    targetView: 'archive',
  },
];


const WorkflowPage: React.FC<WorkflowPageProps> = ({ onNavigate, onBack }) => {
  
  const handleActionClick = (view: View) => {
    onNavigate(view);
  };

  return (
     <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg animate-fade-in">
        <header className="flex items-center justify-between mb-6 border-b border-slate-200 pb-4">
            <div>
                 <button onClick={onBack} className="flex items-center gap-2 text-sm text-slate-600 hover:text-indigo-600 mb-4">
                    <ArrowLeftIcon className="h-5 w-5" />
                    <span>Quay lại Trang chủ</span>
                </button>
                <h2 className="text-3xl font-bold text-slate-800">Quy trình Nghiệp vụ Quản lý Hồ sơ Thi Đua Khen Thưởng</h2>
            </div>
        </header>
        <main className="p-6">
          <div className="space-y-4 -ml-12">
            {steps.map((step, index) => (
              <div key={step.step} className="flex items-start gap-4">
                <div className="flex flex-col items-center self-stretch">
                  <div className="bg-indigo-600 text-white rounded-full h-10 w-10 flex-shrink-0 flex items-center justify-center font-bold text-lg z-10">
                    {step.step}
                  </div>
                  {index < steps.length - 1 && <div className="w-0.5 h-full bg-slate-300"></div>}
                </div>
                <div className="flex-1 pb-8">
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 transform -translate-y-2 hover:shadow-md transition-shadow">
                    <h3 className="font-bold text-indigo-700 text-lg">{step.title}</h3>
                    <p className="text-sm text-slate-600 mt-1"><strong>Làm gì:</strong> {step.description}</p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-semibold bg-slate-200 text-slate-700 px-2 py-1 rounded-full">
                        👤 Ai làm: {step.actor}
                      </span>
                      <button 
                        onClick={() => handleActionClick(step.targetView as View)}
                        className="bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all duration-200 text-sm"
                      >
                        {step.actionText}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
    </div>
  );
};

export default WorkflowPage;