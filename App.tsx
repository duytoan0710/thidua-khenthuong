
import React, { useState, useMemo } from 'react';
import { AwardRecord, View, User, UserRole, RecordStatus, AttachedFile, AwardCategory, Nominee } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import Overview from './components/Overview';
import RecordDetail from './components/RecordDetail';
import RecordForm from './components/RecordForm';
import RecordList from './components/RecordList';
import Guidance from './components/Guidance';
import WorkflowPage from './components/WorkflowModal';
import Sidebar from './components/Sidebar';
import { 
  UserCircleIcon, 
  ClipboardDocumentCheckIcon,
} from './components/icons';

const mockUsers: User[] = [
  { id: 'user-1', name: 'Nguyễn Văn A', role: UserRole.Staff, unit: 'Khoa Công nghệ thông tin' },
  { id: 'user-2', name: 'Trần Thị B', role: UserRole.Staff, unit: 'Phòng Công tác sinh viên' },
  { id: 'user-3', name: 'Lê Minh C', role: UserRole.Council, unit: 'Hội đồng Thi Đua Khen Thưởng' },
  { id: 'user-4', name: 'Phạm Thị D', role: UserRole.Admin, unit: 'Ban Giám hiệu' },
];

const mockRecords: AwardRecord[] = [
    {
        id: 'record-1',
        title: "Hồ sơ đề nghị 'Chiến sĩ Thi đua cơ sở' - Nguyễn Văn A",
        category: AwardCategory.ChienSiThiDuaCoSo,
        date: '2024-07-15',
        proposingUnit: 'Khoa Công nghệ thông tin',
        creatorId: 'user-1',
        status: RecordStatus.Draft,
        submissionForm: { name: 'ToTrinh_CSTĐCS_NVA.pdf', size: 120 * 1024, type: 'application/pdf' },
        achievementReport: { name: 'BaoCaoThanhTich_NVA.docx', size: 350 * 1024, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        meetingMinutes: null,
        decisionDocument: null,
        nominees: [{ id: 'nom-1', name: 'Nguyễn Văn A', unit: 'Khoa Công nghệ thông tin', achievementSummary: 'Hoàn thành xuất sắc nhiệm vụ giảng dạy và nghiên cứu khoa học năm học 2023-2024.', type: 'individual' }],
        otherDocuments: [],
    },
    {
        id: 'record-2',
        title: "Hồ sơ khen thưởng tập thể 'Phòng Công tác sinh viên'",
        category: AwardCategory.LaoDongTienTien,
        date: '2024-07-20',
        proposingUnit: 'Phòng Công tác sinh viên',
        creatorId: 'user-2',
        status: RecordStatus.Submitted,
        submissionForm: { name: 'ToTrinh_TapThe_LĐTT.pdf', size: 210 * 1024, type: 'application/pdf' },
        achievementReport: { name: 'BaoCaoThanhTich_PhongCTSV.docx', size: 850 * 1024, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        meetingMinutes: null,
        decisionDocument: null,
        nominees: [{ id: 'nom-2', name: 'Phòng Công tác sinh viên', unit: 'Phòng Công tác sinh viên', achievementSummary: 'Tổ chức thành công nhiều sự kiện lớn cho sinh viên, hỗ trợ sinh viên hiệu quả.', type: 'collective' }],
        otherDocuments: [{ name: 'MinhChungHoatDong.zip', size: 5 * 1024 * 1024, type: 'application/zip' }],
    },
    {
        id: 'record-3',
        title: "Hồ sơ 'Lao động Tiên tiến' cho giảng viên xuất sắc",
        category: AwardCategory.LaoDongTienTien,
        date: '2024-06-10',
        proposingUnit: 'Khoa Công nghệ thông tin',
        creatorId: 'user-1',
        status: RecordStatus.Approved,
        submissionForm: { name: 'ToTrinh_LĐTT_GV.pdf', size: 150 * 1024, type: 'application/pdf' },
        achievementReport: { name: 'BaoCaoThanhTich_TapTheGV.docx', size: 1200 * 1024, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        meetingMinutes: { name: 'BienBanHop_HDTD_15062024.pdf', size: 450 * 1024, type: 'application/pdf' },
        reviewNotes: "Hội đồng nhất trí thông qua. Các cá nhân có thành tích nổi bật, đóng góp lớn cho Khoa.",
        decisionDocument: null,
        nominees: [
            { id: 'nom-3', name: 'Lê Thị E', unit: 'Khoa Công nghệ thông tin', achievementSummary: 'Đạt giải Nhất hội thi giáo viên dạy giỏi cấp trường.', type: 'individual' },
            { id: 'nom-4', name: 'Trần Văn F', unit: 'Khoa Công nghệ thông tin', achievementSummary: 'Có 02 bài báo khoa học đăng trên tạp chí quốc tế uy tín.', type: 'individual' },
        ],
        otherDocuments: [],
    },
    {
        id: 'record-4',
        title: 'Đề nghị khen thưởng đột xuất cho đội tuyển Olympic',
        category: AwardCategory.BangKhenBo,
        date: '2024-05-25',
        proposingUnit: 'Phòng Công tác sinh viên',
        creatorId: 'user-2',
        status: RecordStatus.Rejected,
        submissionForm: { name: 'ToTrinh_KhenThuongDotXuat_Olympic.pdf', size: 180 * 1024, type: 'application/pdf' },
        achievementReport: { name: 'BaoCaoThanhTich_DoiTuyen.docx', size: 600 * 1024, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        meetingMinutes: { name: 'BienBanHop_HDTD_01062024.pdf', size: 400 * 1024, type: 'application/pdf' },
        reviewNotes: "Hồ sơ chưa đủ minh chứng theo quy định tại khoản 2, điều 5 của quy chế. Yêu cầu bổ sung và trình lại vào đợt sau.",
        decisionDocument: null,
        nominees: [{ id: 'nom-5', name: 'Đội tuyển Olympic Tin học', unit: 'Trường', achievementSummary: 'Đạt Huy chương Bạc tại kỳ thi Olympic Tin học sinh viên toàn quốc.', type: 'collective' }],
        otherDocuments: [],
    },
     {
        id: 'record-5',
        title: "Bằng khen của Bộ cho thành tích nghiên cứu khoa học",
        category: AwardCategory.BangKhenBo,
        date: '2023-11-20',
        proposingUnit: 'Ban Giám hiệu',
        creatorId: 'user-4',
        status: RecordStatus.Approved,
        submissionForm: { name: 'ToTrinh_BangKhenBo.pdf', size: 220 * 1024, type: 'application/pdf' },
        achievementReport: { name: 'BaoCaoThanhTich_NCKH.docx', size: 2500 * 1024, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        meetingMinutes: { name: 'BienBanHop_HDKH.pdf', size: 500 * 1024, type: 'application/pdf' },
        reviewNotes: "Thành tích đặc biệt xuất sắc, có giá trị thực tiễn cao, xứng đáng được khen thưởng cấp Bộ.",
        decisionDocument: { name: 'QuyetDinh_KhenThuong_BoGDDT.pdf', size: 1100 * 1024, type: 'application/pdf' },
        nominees: [{ id: 'nom-6', name: 'PGS. TS. Hoàng Anh Tuấn', unit: 'Khoa Cơ khí', achievementSummary: 'Chủ nhiệm đề tài nghiên cứu khoa học cấp nhà nước được nghiệm thu xuất sắc.', type: 'individual' }],
        otherDocuments: [],
    },
    {
        id: 'record-6',
        title: "Hồ sơ khen thưởng tổng kết năm học 2022-2023 (Lưu trữ)",
        category: AwardCategory.ChienSiThiDuaCoSo,
        date: '2023-07-30',
        proposingUnit: 'Phòng Công tác sinh viên',
        creatorId: 'user-2',
        status: RecordStatus.Archived,
        submissionForm: { name: 'ToTrinh_TongKet_2023.pdf', size: 300 * 1024, type: 'application/pdf' },
        achievementReport: { name: 'BaoCaoTongKet_2023.docx', size: 4500 * 1024, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        meetingMinutes: { name: 'BienBanHop_TongKet_2023.pdf', size: 600 * 1024, type: 'application/pdf' },
        decisionDocument: { name: 'QuyetDinh_KhenThuong_TongKet_2023.pdf', size: 1500 * 1024, type: 'application/pdf' },
        nominees: [
            { id: 'nom-7', name: 'Phan Thị G', unit: 'Phòng Tài chính', achievementSummary: 'Hoàn thành xuất sắc nhiệm vụ năm học.', type: 'individual' },
            { id: 'nom-8', name: 'Vũ Văn H', unit: 'Tổ Thể dục', achievementSummary: 'Đạt danh hiệu giáo viên dạy giỏi cấp thành phố.', type: 'individual' },
        ],
        otherDocuments: [],
        reviewNotes: 'Đã hoàn tất quy trình và lưu trữ theo quy định.',
    },
    {
        id: 'record-7',
        title: "Đề nghị Bằng khen của Bộ cho Khoa CNTT",
        category: AwardCategory.BangKhenBo,
        date: '2024-07-28',
        proposingUnit: 'Khoa Công nghệ thông tin',
        creatorId: 'user-1',
        status: RecordStatus.Submitted,
        submissionForm: { name: 'ToTrinh_BKBo_KCNTT.pdf', size: 190 * 1024, type: 'application/pdf' },
        achievementReport: { name: 'BCThanhTich_KCNTT_5nam.docx', size: 3200 * 1024, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        meetingMinutes: null,
        decisionDocument: null,
        nominees: [{ id: 'nom-9', name: 'Khoa Công nghệ thông tin', unit: 'Khoa Công nghệ thông tin', achievementSummary: '5 năm liền là đơn vị dẫn đầu phong trào nghiên cứu khoa học trong toàn trường.', type: 'collective' }],
        otherDocuments: [],
    },
    {
        id: 'record-8',
        title: "Hồ sơ đề nghị Lao động tiên tiến - Trần Thị B (Bị từ chối)",
        category: AwardCategory.LaoDongTienTien,
        date: '2024-07-01',
        proposingUnit: 'Khoa Công nghệ thông tin',
        creatorId: 'user-1',
        status: RecordStatus.Rejected,
        submissionForm: { name: 'ToTrinh_LĐTT_TTB.pdf', size: 130 * 1024, type: 'application/pdf' },
        achievementReport: { name: 'BCThanhTich_TTB.docx', size: 400 * 1024, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        meetingMinutes: { name: 'BienBanHop_HDTD_10072024.pdf', size: 420 * 1024, type: 'application/pdf' },
        reviewNotes: "Thành tích chưa đủ nổi bật so với tiêu chuẩn. Cần bổ sung thêm minh chứng về hoạt động cộng đồng.",
        decisionDocument: null,
        nominees: [{ id: 'nom-10', name: 'Trần Thị B', unit: 'Phòng Công tác sinh viên', achievementSummary: 'Hoàn thành tốt nhiệm vụ được giao.', type: 'individual' }],
        otherDocuments: [],
    },
    {
        id: 'record-9',
        title: "Hồ sơ thi đua khen thưởng cuối năm (Nháp)",
        category: AwardCategory.ChienSiThiDuaCoSo,
        date: '2024-08-01',
        proposingUnit: 'Khoa Công nghệ thông tin',
        creatorId: 'user-1',
        status: RecordStatus.Draft,
        submissionForm: null,
        achievementReport: null,
        meetingMinutes: null,
        decisionDocument: null,
        nominees: [],
        otherDocuments: [],
    },
    {
        id: 'record-10',
        title: "Khen thưởng đột xuất cho công tác tuyển sinh 2024",
        category: AwardCategory.Other,
        date: '2024-07-25',
        proposingUnit: 'Phòng Công tác sinh viên',
        creatorId: 'user-2',
        status: RecordStatus.Approved,
        submissionForm: { name: 'TTr_KhenThuong_TuyenSinh.pdf', size: 250 * 1024, type: 'application/pdf' },
        achievementReport: { name: 'BC_CongTacTuyenSinh2024.docx', size: 1500 * 1024, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        meetingMinutes: { name: 'BBHop_KhenThuong_TS.pdf', size: 300 * 1024, type: 'application/pdf' },
        reviewNotes: "Hoàn thành vượt chỉ tiêu tuyển sinh năm học 2024-2025.",
        decisionDocument: null,
        nominees: [{ id: 'nom-11', name: 'Phòng Công tác sinh viên', unit: 'Phòng Công tác sinh viên', achievementSummary: 'Đạt và vượt 115% chỉ tiêu tuyển sinh, có nhiều sáng kiến đổi mới trong công tác tư vấn.', type: 'collective' }],
        otherDocuments: [],
    },
    {
        id: 'record-11',
        title: "Đề xuất khen thưởng định kỳ - Phòng CTSV (Nháp)",
        category: AwardCategory.LaoDongTienTien,
        date: '2024-08-05',
        proposingUnit: 'Phòng Công tác sinh viên',
        creatorId: 'user-2',
        status: RecordStatus.Draft,
        submissionForm: null,
        achievementReport: null,
        meetingMinutes: null,
        decisionDocument: null,
        nominees: [{ id: 'nom-12', name: 'Phòng Công tác sinh viên', unit: 'Phòng Công tác sinh viên', achievementSummary: 'Hoàn thành tốt nhiệm vụ trong đợt thi đua quý 3.', type: 'collective' }],
        otherDocuments: [],
    },
    {
        id: 'record-12',
        title: "Hồ sơ đề nghị công nhận Sáng kiến cấp trường",
        category: AwardCategory.Other,
        date: '2024-07-29',
        proposingUnit: 'Khoa Công nghệ thông tin',
        creatorId: 'user-1',
        status: RecordStatus.Submitted,
        submissionForm: { name: 'ToTrinh_SangKien_NVA.pdf', size: 180 * 1024, type: 'application/pdf' },
        achievementReport: { name: 'MoTa_SangKien_NVA.docx', size: 1024 * 1024, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        meetingMinutes: null,
        decisionDocument: null,
        nominees: [{ id: 'nom-13', name: 'Nguyễn Văn A', unit: 'Khoa Công nghệ thông tin', achievementSummary: 'Sáng kiến "Ứng dụng AI trong quản lý thư viện số" giúp tiết kiệm 30% thời gian tra cứu.', type: 'individual' }],
        otherDocuments: [],
    },
    {
        id: 'record-13',
        title: "Khen thưởng công tác tình nguyện hè 2024",
        category: AwardCategory.BangKhenBo,
        date: '2024-07-22',
        proposingUnit: 'Phòng Công tác sinh viên',
        creatorId: 'user-2',
        status: RecordStatus.Approved,
        submissionForm: { name: 'TTr_KhenThuong_He2024.pdf', size: 210 * 1024, type: 'application/pdf' },
        achievementReport: { name: 'BCTongKet_TinhNguyenHe.docx', size: 1800 * 1024, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        meetingMinutes: { name: 'BBHop_KhenThuong_He.pdf', size: 350 * 1024, type: 'application/pdf' },
        reviewNotes: "Chiến dịch có ý nghĩa xã hội lớn, lan tỏa hình ảnh đẹp của nhà trường. Hội đồng nhất trí 100%.",
        decisionDocument: null,
        nominees: [{ id: 'nom-14', name: 'Đội sinh viên tình nguyện', unit: 'Trường', achievementSummary: 'Hoàn thành 5 công trình thanh niên tại xã X, huyện Y, tỉnh Z.', type: 'collective' }],
        otherDocuments: [],
    },
    {
        id: 'record-14',
        title: "Đề nghị khen thưởng cá nhân đột xuất - Lê Thị E",
        category: AwardCategory.Other,
        date: '2024-06-15',
        proposingUnit: 'Khoa Công nghệ thông tin',
        creatorId: 'user-1',
        status: RecordStatus.Rejected,
        submissionForm: { name: 'ToTrinh_KhenThuong_LTE.pdf', size: 140 * 1024, type: 'application/pdf' },
        achievementReport: { name: 'BCThanhTich_LTE.docx', size: 300 * 1024, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        meetingMinutes: { name: 'BBHop_HDTD_20062024.pdf', size: 410 * 1024, type: 'application/pdf' },
        reviewNotes: "Thành tích chưa đủ thuyết phục, cần thêm minh chứng về hiệu quả công việc mang lại. Đề nghị theo dõi thêm và xét vào đợt cuối năm.",
        decisionDocument: null,
        nominees: [{ id: 'nom-15', name: 'Lê Thị E', unit: 'Khoa Công nghệ thông tin', achievementSummary: 'Có sáng kiến cải tiến quy trình làm việc nhóm.', type: 'individual' }],
        otherDocuments: [],
    },
    {
        id: 'record-15',
        title: "Hồ sơ CSTĐCS năm học 2022-2023 - Khoa CNTT (Lưu trữ)",
        category: AwardCategory.ChienSiThiDuaCoSo,
        date: '2023-07-15',
        proposingUnit: 'Khoa Công nghệ thông tin',
        creatorId: 'user-1',
        status: RecordStatus.Archived,
        submissionForm: { name: 'ToTrinh_CSTĐCS_CNTT_2023.pdf', size: 250 * 1024, type: 'application/pdf' },
        achievementReport: { name: 'BaoCao_CSTĐCS_CNTT_2023.docx', size: 1800 * 1024, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        meetingMinutes: { name: 'BBHop_CSTĐCS_CNTT_2023.pdf', size: 500 * 1024, type: 'application/pdf' },
        decisionDocument: { name: 'QDKhenThuong_CSTĐCS_CNTT_2023.pdf', size: 1200 * 1024, type: 'application/pdf' },
        nominees: [
            { id: 'nom-16', name: 'Nguyễn Văn A', unit: 'Khoa Công nghệ thông tin', achievementSummary: 'Hoàn thành xuất sắc nhiệm vụ năm học 2022-2023.', type: 'individual' },
            { id: 'nom-17', name: 'Lê Thị E', unit: 'Khoa Công nghệ thông tin', achievementSummary: 'Có nhiều đóng góp trong công tác nghiên cứu khoa học.', type: 'individual' },
        ],
        otherDocuments: [],
        reviewNotes: 'Đã hoàn tất lưu trữ.',
    },
    {
        id: 'record-16',
        title: "Hồ sơ LĐTT năm học 2022-2023 - Phòng Tài chính (Lưu trữ)",
        category: AwardCategory.LaoDongTienTien,
        date: '2023-07-20',
        proposingUnit: 'Phòng Tài chính',
        creatorId: 'user-2',
        status: RecordStatus.Archived,
        submissionForm: { name: 'ToTrinh_LĐTT_PTC_2023.pdf', size: 210 * 1024, type: 'application/pdf' },
        achievementReport: { name: 'BaoCao_LĐTT_PTC_2023.docx', size: 950 * 1024, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        meetingMinutes: { name: 'BBHop_LĐTT_PTC_2023.pdf', size: 480 * 1024, type: 'application/pdf' },
        decisionDocument: { name: 'QDKhenThuong_LĐTT_PTC_2023.pdf', size: 1100 * 1024, type: 'application/pdf' },
        nominees: [{ id: 'nom-18', name: 'Phòng Tài chính', unit: 'Phòng Tài chính', achievementSummary: 'Hoàn thành xuất sắc nhiệm vụ tài chính, đảm bảo thu chi minh bạch.', type: 'collective' }],
        otherDocuments: [],
        reviewNotes: 'Lưu trữ theo quy định.',
    },
    {
        id: 'record-17',
        title: "Bằng khen Bộ cho NCKH 2024 - Khoa Cơ khí (Lưu trữ)",
        category: AwardCategory.BangKhenBo,
        date: '2024-07-25',
        proposingUnit: 'Khoa Cơ khí',
        creatorId: 'user-4',
        status: RecordStatus.Archived,
        submissionForm: { name: 'ToTrinh_BKBo_CK_2024.pdf', size: 300 * 1024, type: 'application/pdf' },
        achievementReport: { name: 'BaoCao_NCKH_CK_2024.docx', size: 2200 * 1024, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        meetingMinutes: { name: 'BBHop_NCKH_CK_2024.pdf', size: 600 * 1024, type: 'application/pdf' },
        decisionDocument: { name: 'QDKhenThuong_BKBo_CK_2024.pdf', size: 1500 * 1024, type: 'application/pdf' },
        nominees: [{ id: 'nom-19', name: 'PGS. TS. Hoàng Anh Tuấn', unit: 'Khoa Cơ khí', achievementSummary: 'Công trình nghiên cứu cấp Bộ được đánh giá cao.', type: 'individual' }],
        otherDocuments: [],
        reviewNotes: 'Đã hoàn thành và lưu trữ.',
    },
    {
        id: 'record-18',
        title: "Khen thưởng tập thể Tổ Thể dục năm học 2023-2024 (Lưu trữ)",
        category: AwardCategory.LaoDongTienTien,
        date: '2024-07-18',
        proposingUnit: 'Tổ Thể dục',
        creatorId: 'user-2',
        status: RecordStatus.Archived,
        submissionForm: { name: 'ToTrinh_LĐTT_TTD_2024.pdf', size: 190 * 1024, type: 'application/pdf' },
        achievementReport: { name: 'BaoCao_LĐTT_TTD_2024.docx', size: 800 * 1024, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        meetingMinutes: { name: 'BBHop_LĐTT_TTD_2024.pdf', size: 450 * 1024, type: 'application/pdf' },
        decisionDocument: { name: 'QDKhenThuong_LĐTT_TTD_2024.pdf', size: 1000 * 1024, type: 'application/pdf' },
        nominees: [{ id: 'nom-20', name: 'Tổ Thể dục', unit: 'Tổ Thể dục', achievementSummary: 'Tổ chức thành công Hội thao cấp trường, đạt nhiều giải thưởng cấp thành phố.', type: 'collective' }],
        otherDocuments: [],
        reviewNotes: 'Đã lưu trữ.',
    },
    {
        id: 'record-19',
        title: "Hồ sơ CSTĐCS - Phạm Thị D - Năm học 2024-2025 (Lưu trữ)",
        category: AwardCategory.ChienSiThiDuaCoSo,
        date: '2025-07-20',
        proposingUnit: 'Ban Giám hiệu',
        creatorId: 'user-4',
        status: RecordStatus.Archived,
        submissionForm: { name: 'ToTrinh_CSTĐCS_PTD_2025.pdf', size: 220 * 1024, type: 'application/pdf' },
        achievementReport: { name: 'BaoCao_CSTĐCS_PTD_2025.docx', size: 1500 * 1024, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        meetingMinutes: { name: 'BBHop_CSTĐCS_PTD_2025.pdf', size: 550 * 1024, type: 'application/pdf' },
        decisionDocument: { name: 'QDKhenThuong_CSTĐCS_PTD_2025.pdf', size: 1300 * 1024, type: 'application/pdf' },
        nominees: [{ id: 'nom-21', name: 'Phạm Thị D', unit: 'Ban Giám hiệu', achievementSummary: 'Hoàn thành xuất sắc nhiệm vụ quản lý, có nhiều sáng kiến cải tiến quy trình.', type: 'individual' }],
        otherDocuments: [],
        reviewNotes: 'Đã hoàn thành và lưu trữ.',
    },
    {
        id: 'record-20',
        title: "Hồ sơ tổng kết thi đua năm học 2025-2026 (Lưu trữ)",
        category: AwardCategory.Other,
        date: '2026-07-30',
        proposingUnit: 'Hội đồng Thi Đua Khen Thưởng',
        creatorId: 'user-3',
        status: RecordStatus.Archived,
        submissionForm: { name: 'ToTrinh_TongKet_2026.pdf', size: 400 * 1024, type: 'application/pdf' },
        achievementReport: { name: 'BaoCaoTongKet_2026.docx', size: 5000 * 1024, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        meetingMinutes: { name: 'BBHop_TongKet_2026.pdf', size: 700 * 1024, type: 'application/pdf' },
        decisionDocument: { name: 'QuyetDinh_KhenThuong_TongKet_2026.pdf', size: 2000 * 1024, type: 'application/pdf' },
        nominees: [
            { id: 'nom-22', name: 'Khoa Công nghệ thông tin', unit: 'Khoa Công nghệ thông tin', achievementSummary: 'Đơn vị xuất sắc toàn diện.', type: 'collective' },
            { id: 'nom-23', name: 'Trần Văn F', unit: 'Khoa Công nghệ thông tin', achievementSummary: 'Cá nhân tiêu biểu trong phong trào thi đua.', type: 'individual' },
        ],
        otherDocuments: [],
        reviewNotes: 'Đã hoàn tất quy trình lưu trữ cho năm học 2025-2026.',
    },
    {
        id: 'record-21',
        title: "Hồ sơ khen thưởng Phòng CTSV năm học 2024-2025 (Lưu trữ)",
        category: AwardCategory.LaoDongTienTien,
        date: '2025-07-28',
        proposingUnit: 'Phòng Công tác sinh viên',
        creatorId: 'user-2',
        status: RecordStatus.Archived,
        submissionForm: { name: 'ToTrinh_LĐTT_CTSV_2025.pdf', size: 280 * 1024, type: 'application/pdf' },
        achievementReport: { name: 'BaoCao_LĐTT_CTSV_2025.docx', size: 1800 * 1024, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        meetingMinutes: { name: 'BBHop_LĐTT_CTSV_2025.pdf', size: 520 * 1024, type: 'application/pdf' },
        decisionDocument: { name: 'QDKhenThuong_LĐTT_CTSV_2025.pdf', size: 1400 * 1024, type: 'application/pdf' },
        nominees: [{ id: 'nom-24', name: 'Phòng Công tác sinh viên', unit: 'Phòng Công tác sinh viên', achievementSummary: 'Hoàn thành xuất sắc nhiệm vụ, tổ chức nhiều hoạt động ý nghĩa cho sinh viên.', type: 'collective' }],
        otherDocuments: [],
        reviewNotes: 'Đã hoàn tất lưu trữ.',
    },
    {
        id: 'record-22',
        title: "Hồ sơ khen thưởng Khoa Cơ khí năm học 2023-2024 (Lưu trữ)",
        category: AwardCategory.LaoDongTienTien,
        date: '2024-07-22',
        proposingUnit: 'Khoa Cơ khí',
        creatorId: 'user-4',
        status: RecordStatus.Archived,
        submissionForm: { name: 'ToTrinh_LĐTT_CK_2024.pdf', size: 200 * 1024, type: 'application/pdf' },
        achievementReport: { name: 'BaoCao_LĐTT_CK_2024.docx', size: 1100 * 1024, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        meetingMinutes: { name: 'BBHop_LĐTT_CK_2024.pdf', size: 480 * 1024, type: 'application/pdf' },
        decisionDocument: { name: 'QDKhenThuong_LĐTT_CK_2024.pdf', size: 1300 * 1024, type: 'application/pdf' },
        nominees: [{ id: 'nom-25', name: 'Khoa Cơ khí', unit: 'Khoa Cơ khí', achievementSummary: 'Có nhiều cải tiến trong giảng dạy và thực hành, đạt giải cao trong hội thi tay nghề cấp thành phố.', type: 'collective' }],
        otherDocuments: [],
        reviewNotes: 'Đã hoàn tất và lưu trữ theo quy định.',
    },
];

const mockAllStaff: Array<{ id: string; name: string; unit: string; }> = [
  { id: 'staff-1', name: 'Nguyễn Văn A', unit: 'Khoa Công nghệ thông tin' },
  { id: 'staff-2', name: 'Trần Thị B', unit: 'Phòng Công tác sinh viên' },
  { id: 'staff-3', name: 'Lê Thị E', unit: 'Khoa Công nghệ thông tin' },
  { id: 'staff-4', name: 'Trần Văn F', unit: 'Khoa Công nghệ thông tin' },
  { id: 'staff-5', name: 'Phan Thị G', unit: 'Phòng Tài chính' },
  { id: 'staff-6', name: 'Vũ Văn H', unit: 'Tổ Thể dục' },
  { id: 'staff-7', name: 'PGS. TS. Hoàng Anh Tuấn', unit: 'Khoa Cơ khí' },
  { id: 'staff-8', name: 'Phạm Thị D', unit: 'Ban Giám hiệu' },
  { id: 'staff-9', name: 'Lê Minh C', unit: 'Hội đồng Thi Đua Khen Thưởng' },
];

const mockAllCollectives: Array<{ id: string; name: string; }> = [
  { id: 'unit-1', name: 'Khoa Công nghệ thông tin' },
  { id: 'unit-2', name: 'Phòng Công tác sinh viên' },
  { id: 'unit-3', name: 'Phòng Tài chính' },
  { id: 'unit-4', name: 'Khoa Cơ khí' },
  { id: 'unit-5', name: 'Tổ Thể dục' },
  { id: 'unit-6', name: 'Ban Giám hiệu' },
  { id: 'unit-7', name: 'Hội đồng Thi Đua Khen Thưởng' },
  { id: 'unit-8', name: 'Đội tuyển Olympic Tin học' },
  { id: 'unit-9', name: 'Đội sinh viên tình nguyện' },
];


const App: React.FC = () => {
  const [records, setRecords] = useLocalStorage<AwardRecord[]>('awardRecords_v3', mockRecords);
  const [currentView, setCurrentView] = useState<View>('overview');
  const [activeParentView, setActiveParentView] = useState<View>('records');
  const [activeRecordId, setActiveRecordId] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<User>(mockUsers[0]);

  const activeRecord = useMemo(() => {
    return records.find(r => r.id === activeRecordId) || null;
  }, [records, activeRecordId]);

  const visibleRecords = useMemo(() => {
    const allRecords = records.filter(r => r.status !== RecordStatus.Archived);
    switch (currentUser.role) {
      case UserRole.Staff:
        return allRecords.filter(r => r.creatorId === currentUser.id);
      case UserRole.Council:
        return allRecords.filter(r => [RecordStatus.Submitted, RecordStatus.Approved, RecordStatus.Rejected].includes(r.status));
      case UserRole.Admin:
      default:
        return allRecords;
    }
  }, [records, currentUser]);

  const archivedRecords = useMemo(() => {
    const allArchived = records.filter(r => r.status === RecordStatus.Archived);
     switch (currentUser.role) {
      case UserRole.Staff:
        return allArchived.filter(r => r.creatorId === currentUser.id);
      case UserRole.Admin:
      case UserRole.Council:
      default:
        return allArchived;
    }
  }, [records, currentUser]);

  const handleNavigate = (view: View) => {
    setActiveRecordId(null);
    setCurrentView(view);
    if (view === 'records' || view === 'archive') {
        setActiveParentView(view);
    }
  }

  const handleAddNew = () => {
    setActiveRecordId(null);
    setCurrentView('form');
  };

  const handleSelectRecord = (id: string) => {
    setActiveRecordId(id);
    setCurrentView('detail');
  };

  const handleEditRecord = (id: string) => {
    setActiveRecordId(id);
    setCurrentView('form');
  };

  const handleDeleteRecord = (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa hồ sơ này không?')) {
      setRecords(records.filter(r => r.id !== id));
      if (activeRecordId === id) {
        setCurrentView(activeParentView);
        setActiveRecordId(null);
      }
    }
  };

  const handleSaveRecord = (record: AwardRecord) => {
    const isEditing = records.some(r => r.id === record.id);
    if (isEditing) {
      setRecords(records.map(r => (r.id === record.id ? record : r)));
    } else {
      const newRecord = { 
        ...record, 
        creatorId: currentUser.id,
        proposingUnit: currentUser.unit,
      };
      setRecords([...records, newRecord]);
    }
    setCurrentView(activeParentView);
    setActiveRecordId(null);
  };

  const handleDecision = (id: string, newStatus: RecordStatus.Approved | RecordStatus.Rejected, reviewNotes: string, meetingMinutes: any) => {
    setRecords(prevRecords => prevRecords.map(r => 
        r.id === id 
        ? { ...r, status: newStatus, reviewNotes, meetingMinutes: meetingMinutes || r.meetingMinutes } 
        : r
    ));
    setCurrentView('detail');
  }

  const handleStatusChange = (id: string, status: RecordStatus) => {
     setRecords(prevRecords => prevRecords.map(r => r.id === id ? { ...r, status } : r));
     setCurrentView('detail');
  }

  const handleUploadDecisionDocument = (id: string, file: AttachedFile) => {
    setRecords(prevRecords => prevRecords.map(r =>
      r.id === id
      ? { ...r, decisionDocument: file }
      : r
    ));
    setCurrentView('detail');
  };

  const handleBack = () => {
    setCurrentView(activeParentView);
    setActiveRecordId(null);
  };
  
  const handleBackToOverview = () => {
      setCurrentView('overview');
      setActiveRecordId(null);
  }

  const renderContent = () => {
    switch (currentView) {
      case 'workflow':
        return <WorkflowPage onNavigate={handleNavigate} onBack={handleBackToOverview} />;
      case 'form':
        return <RecordForm recordToEdit={activeRecord} onSave={handleSaveRecord} onCancel={handleBack} currentUser={currentUser} allStaff={mockAllStaff} allCollectives={mockAllCollectives} />;
      case 'detail':
        return activeRecord ? <RecordDetail record={activeRecord} onBack={handleBack} onEdit={handleEditRecord} onDelete={handleDeleteRecord} onStatusChange={handleStatusChange} onDecision={handleDecision} onUploadDecisionDocument={handleUploadDecisionDocument} currentUser={currentUser} /> : null;
      case 'records':
        return <RecordList records={visibleRecords} onSelectRecord={handleSelectRecord} onDeleteRecord={handleDeleteRecord} onEditRecord={handleEditRecord} currentUser={currentUser} onAddNew={handleAddNew} title="Quản lý Hồ sơ" />;
      case 'archive':
        return <RecordList records={archivedRecords} onSelectRecord={handleSelectRecord} onDeleteRecord={handleDeleteRecord} onEditRecord={handleEditRecord} currentUser={currentUser} onAddNew={handleAddNew} title="Hồ sơ Lưu trữ" allowAdd={false} />;
      case 'guidance':
        return <Guidance />;
      case 'overview':
      default:
        const stats = {
            total: records.length,
            pending: records.filter(r => r.status === RecordStatus.Submitted).length,
            approved: records.filter(r => r.status === RecordStatus.Approved).length,
            archived: archivedRecords.length,
        };
        return <Overview currentUser={currentUser} stats={stats} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100 font-sans text-slate-800">
      <Sidebar currentView={currentView} activeParentView={activeParentView} onNavigate={handleNavigate} />
      
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white shadow-sm sticky top-0 z-30 border-b border-slate-200">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-end h-16 gap-4">
              <button 
                onClick={() => handleNavigate('workflow')}
                className="flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-2 rounded-md transition-colors"
              >
                <ClipboardDocumentCheckIcon className="h-5 w-5" />
                <span>Xem quy trình</span>
              </button>
              <div className="flex items-center gap-2">
                  <UserCircleIcon className="h-6 w-6 text-slate-500" />
                  <select
                      value={currentUser.id}
                      onChange={(e) => setCurrentUser(mockUsers.find(u => u.id === e.target.value)!)}
                      className="bg-white border-slate-200 rounded-md p-1 text-sm font-medium focus:ring-indigo-500 focus:border-indigo-500"
                  >
                      {mockUsers.map(user => (
                          <option key={user.id} value={user.id}>
                              {user.name} ({user.role})
                          </option>
                      ))}
                  </select>
              </div>
            </div>
          </div>
        </header>
        
        <main className="flex-1 container mx-auto p-4 sm:p-6 lg:p-8">
          {renderContent()}
        </main>
        
        <footer className="text-center py-4 text-slate-500 text-sm bg-slate-100 border-t mt-auto">
        </footer>
      </div>
    </div>
  );
};

export default App;
