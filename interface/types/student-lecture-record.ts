export interface StudentLectureRecord {
  id: number;
  lecture_id: number;
  student_id: number;
  homework?: number | null;
  quiz?: number | null;
  attendance?: "Present" | "Late" | "Absent" | "Excused" | string | null;
}
