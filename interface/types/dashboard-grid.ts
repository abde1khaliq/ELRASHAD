import { Student } from "./student";
import { Lecture } from "./lecture";

export type DashboardTab = "students" | "lectures";
export type LectureSubTab = "attendance" | "quiz" | "homework";

export interface LectureSession {
  id: string;
  rawId?: number;
  title: string;
  date: string;
  number: number;
  quizTotal?: number | null;
}

export function formatLectureDate(dateStr?: string | null): string {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const currentYear = new Date().getFullYear();
    const dateYear = d.getFullYear();
    if (dateYear !== currentYear) {
      return d.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
    });
  } catch {
    return dateStr || "—";
  }
}

export function mapLectureToSession(
  lecture: Lecture,
  index: number
): LectureSession {
  const number = index + 1;
  const title =
    lecture.name && lecture.name.trim().length > 0
      ? lecture.name.trim()
      : `Lecture ${number}`;
  const date = formatLectureDate(lecture.created_at);

  return {
    id: `lec-${lecture.id}`,
    rawId: lecture.id,
    title,
    date,
    number,
    quizTotal: lecture.quiz_total ?? null,
  };
}

export interface AttendanceRecord {
  sessionId: string;
  status: "Present" | "Late" | "Absent" | "Excused";
  time?: string;
}

export interface StudentAttendanceRow {
  student: Student;
  records: Record<string, AttendanceRecord>;
  totalAttended: number;
  attendanceRate: number;
}

export interface Quiz {
  id: string;
  title: string;
  date: string;
  maxScore: number;
  weight: string;
}

export interface QuizScore {
  quizId: string;
  score: number | null; // null if absent/not taken
  feedback?: string;
}

export interface StudentQuizRow {
  student: Student;
  scores: Record<string, QuizScore>;
  totalScore: number;
  maxTotalScore: number;
  averagePercentage: number;
  letterGrade: string;
}

export interface HomeworkAssignment {
  id: string;
  title: string;
  dueDate: string;
  maxPoints: number;
}

export interface HomeworkSubmission {
  assignmentId: string;
  status: "Submitted" | "Graded" | "Late" | "Missing";
  points?: number;
}

export interface StudentHomeworkRow {
  student: Student;
  submissions: Record<string, HomeworkSubmission>;
  completedCount: number;
  totalAssignments: number;
  completionRate: number;
}