
import React from 'react';
import { 
  UsersIcon, 
  PencilIcon, 
  PaperAirplaneIcon, 
  ArchiveBoxIcon,
  InformationCircleIcon, 
  MegaphoneIcon, 
  ShieldCheckIcon 
} from './icons';

// Data for the process steps for easier mapping and styling
const processSteps = [
  {
    icon: UsersIcon,
    title: 'Thành lập Hội đồng Thi đua - Khen thưởng',
    description: 'Hội đồng gồm ban giám hiệu, đại diện công đoàn, đoàn thanh niên, tổng phụ trách Đội, tổ trưởng chuyên môn và các tổ trưởng văn phòng, và một số giáo viên chủ chốt.',
  },
  {
    icon: MegaphoneIcon,
    title: 'Tổ chức phát động thi đua',
    description: 'Người đứng đầu phát động phong trào thi đua, tạo điều kiện để cá nhân và tập thể tham gia tự nguyện.',
  },
  {
    icon: PencilIcon,
    title: 'Lập hồ sơ đề nghị khen thưởng',
    description: (
      <>
        <ul className="list-disc list-inside space-y-1 text-slate-600">
          <li><strong>Đối với cá nhân:</strong> Chuẩn bị hồ sơ đề nghị khen thưởng bao gồm báo cáo thành tích và các tài liệu khác theo yêu cầu.</li>
          <li><strong>Đối với tập thể:</strong> Lập tờ trình, biên bản họp Hội đồng Thi đua - Khen thưởng, và danh sách các cá nhân, đơn vị được đề nghị.</li>
        </ul>
        <p className="mt-3 text-sm text-indigo-700 bg-indigo-50 p-3 rounded-lg border border-indigo-200 shadow-sm">
          <em>Sử dụng chức năng "Tạo hồ sơ mới" trong hệ thống này để thực hiện bước này.</em>
        </p>
      </>
    ),
  },
  {
    icon: PaperAirplaneIcon,
    title: 'Nộp hồ sơ và Xét duyệt',
    description: 'Sau khi hoàn tất và trình hồ sơ trên hệ thống, hồ sơ sẽ được Hội đồng xét duyệt. Các hồ sơ được duyệt sẽ được tổng hợp để nộp cho cơ quan có thẩm quyền cấp trên (ví dụ: cấp tỉnh, Bộ).',
  },
  {
    icon: ArchiveBoxIcon,
    title: 'Theo dõi và Lưu trữ hồ sơ',
    description: 'Sau khi có kết quả khen thưởng, hồ sơ cần được cập nhật trạng thái và chuyển vào mục "Hồ sơ Lưu trữ" để làm bằng chứng và tham khảo cho các lần sau.',
  },
];

const Guidance: React.FC = () => {
  return (
    <div className="min-h-full bg-gradient-to-br from-slate-50 to-indigo-100 p-4 sm:p-8 rounded-xl animate-fade-in">
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Header Section */}
        <header className="text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-800 tracking-tight">
            Hướng dẫn & Quy định
          </h1>
          <p className="mt-4 text-lg text-slate-600 max-w-3xl mx-auto">
            Công tác quản lý hồ sơ thi đua khen thưởng tại nhà trường cần đảm bảo việc lập hồ sơ đề nghị công nhận danh hiệu, khen thưởng một cách chính xác và đầy đủ, tuân thủ các quy định hiện hành.
          </p>
        </header>

        {/* Responsibility Section */}
        <div className="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-lg border border-slate-200">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 bg-indigo-100 p-3 rounded-full">
              <ShieldCheckIcon className="h-7 w-7 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Trách nhiệm</h2>
              <p className="mt-2 text-slate-700">
                Người đứng đầu nhà trường chịu trách nhiệm về kết quả thi đua và khen thưởng, có quyền quyết định và trình cấp trên khen thưởng cho các cá nhân và tập thể xứng đáng. Hồ sơ cần tuân thủ các quy định hiện hành của <strong>Luật Thi đua, Khen thưởng 2022</strong> và các văn bản hướng dẫn chi tiết của ngành giáo dục.
              </p>
            </div>
          </div>
        </div>

        {/* Process Section */}
        <div>
          <h2 className="text-3xl font-bold text-slate-800 text-center mb-10">Các bước quản lý hồ sơ</h2>
          <div className="relative">
            {/* The connecting line */}
            <div className="absolute left-6 top-0 h-full w-0.5 bg-indigo-200" aria-hidden="true"></div>
            
            <div className="space-y-10">
              {processSteps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div key={index} className="relative flex items-start gap-6">
                    {/* Step number and icon */}
                    <div className="flex-shrink-0 flex flex-col items-center gap-2 z-10">
                      <div className="h-12 w-12 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-xl shadow-md ring-4 ring-white">
                        {index + 1}
                      </div>
                    </div>
                    
                    {/* Step content */}
                    <div className="flex-1 pt-1.5">
                      <div className="bg-white rounded-xl shadow-md border border-slate-200 p-6 transition-all hover:shadow-lg hover:border-indigo-300">
                        <div className="flex items-center gap-3 mb-3">
                          <Icon className="h-6 w-6 text-indigo-500 flex-shrink-0" />
                          <h3 className="text-xl font-semibold text-slate-800">{step.title}</h3>
                        </div>
                        <div className="text-slate-700 text-base">{step.description}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Important Notes Section */}
        <div className="bg-amber-50/80 backdrop-blur-sm p-8 rounded-2xl shadow-lg border-l-4 border-amber-400">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 bg-amber-100 p-3 rounded-full">
              <InformationCircleIcon className="h-7 w-7 text-amber-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Lưu ý quan trọng</h2>
              <ul className="mt-3 space-y-2 list-disc list-outside ml-5 text-slate-700">
                <li>Người đứng đầu nhà trường chịu trách nhiệm về mọi quyết định liên quan đến công tác thi đua và khen thưởng.</li>
                <li>Hồ sơ đề nghị khen thưởng cần tuân thủ các quy định hiện hành của Luật Thi đua, khen thưởng và các văn bản hướng dẫn chi tiết của Bộ Giáo dục và Đào tạo.</li>
                <li>Mỗi loại hình khen thưởng có tiêu chuẩn và yêu cầu riêng, cần tham khảo các quy định cụ thể để chuẩn bị hồ sơ đầy đủ và chính xác.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Guidance;
