
export interface Nominee {
  id: string;
  name: string;
  unit: string;
  achievementSummary: string;
  type?: 'individual' | 'collective';
}

export interface AttachedFile {
  name: string;
  size: number;
  type: string;
}

export enum RecordStatus {
  Draft = 'Bản nháp',
  Submitted = 'Chờ duyệt',
  Approved = 'Đã duyệt',
  Rejected = 'Bị từ chối',
  Archived = 'Đã lưu trữ',
}

export enum UserRole {
  Staff = 'Cán bộ',
  Council = 'Hội đồng',
  Admin = 'Quản trị viên',
}

export enum AwardCategory {
  LaoDongTienTien = 'Lao động Tiên tiến',
  ChienSiThiDuaCoSo = 'Chiến sĩ Thi đua cơ sở',
  ChienSiThiDuaTinh = 'Chiến sĩ Thi đua cấp Tỉnh/Bộ',
  BangKhenBo = 'Bằng khen của Bộ/Ngành/Tỉnh',
  BangKhenThuTuong = 'Bằng khen của Thủ tướng Chính phủ',
  Other = 'Hình thức khác'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  unit: string;
}

export interface AwardRecord {
  id: string;
  title: string;
  category: AwardCategory;
  date: string;
  proposingUnit: string;
  creatorId: string; // To link record to a user
  status: RecordStatus;
  submissionForm: AttachedFile | null;
  meetingMinutes: AttachedFile | null; // Added by council
  nominees: Nominee[];
  achievementReport: AttachedFile | null;
  otherDocuments: AttachedFile[];
  reviewNotes?: string; // Notes from the council
  decisionDocument?: AttachedFile | null; // Added for step 4
}

export type View = 'overview' | 'records' | 'archive' | 'guidance' | 'form' | 'detail' | 'workflow';