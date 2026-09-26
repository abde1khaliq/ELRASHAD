import { Student } from "./student";
import { Lecture } from "./lecture";
import { StudentLectureRecord } from "./student-lecture-record";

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

// Sample mock sessions, quizzes, and assignments for layout demo
export const DEFAULT_SESSIONS: LectureSession[] = [
  { id: "lec-1", title: "Introduction & Vectors", date: "01 Sep", number: 1 },
  { id: "lec-2", title: "Matrix Operations", date: "08 Sep", number: 2 },
  { id: "lec-3", title: "Linear Transformations", date: "15 Sep", number: 3 },
  { id: "lec-4", title: "Determinants & Systems", date: "22 Sep", number: 4 },
  { id: "lec-5", title: "Vector Spaces Review", date: "29 Sep", number: 5 },
  { id: "lec-6", title: "Eigenvalues & Eigenvectors", date: "06 Oct", number: 6 },
  { id: "lec-7", title: "Diagonalization", date: "13 Oct", number: 7 },
  { id: "lec-8", title: "Inner Product Spaces", date: "20 Oct", number: 8 },
  { id: "lec-9", title: "Gram-Schmidt Process", date: "27 Oct", number: 9 },
  { id: "lec-10", title: "Mid-Term Review & Lab", date: "03 Nov", number: 10 },
  { id: "lec-11", title: "Orthogonal Projections", date: "10 Nov", number: 11 },
  { id: "lec-12", title: "Symmetric Matrices & SVD", date: "17 Nov", number: 12 },
  { id: "lec-13", title: "Linear Differential Eq.", date: "24 Nov", number: 13 },
  { id: "lec-14", title: "Numerical Linear Algebra", date: "01 Dec", number: 14 },
  { id: "lec-15", title: "Applied Applications", date: "08 Dec", number: 15 },
  { id: "lec-16", title: "Final Comprehensive Review", date: "15 Dec", number: 16 },
];

export const DEFAULT_QUIZZES: Quiz[] = [
  { id: "q-1", title: "Vectors Quiz", date: "05 Sep", maxScore: 20, weight: "15%" },
  { id: "q-2", title: "Matrix Algebra", date: "12 Sep", maxScore: 20, weight: "15%" },
  { id: "q-3", title: "Linear Equations", date: "19 Sep", maxScore: 25, weight: "20%" },
  { id: "q-4", title: "Midterm Exam", date: "26 Sep", maxScore: 50, weight: "50%" },
];

export const DEFAULT_ASSIGNMENTS: HomeworkAssignment[] = [
  { id: "hw-1", title: "HW 01 - Vector Spaces", dueDate: "04 Sep", maxPoints: 10 },
  { id: "hw-2", title: "HW 02 - Gaussian Elimination", dueDate: "11 Sep", maxPoints: 10 },
  { id: "hw-3", title: "HW 03 - Eigenvalue Proofs", dueDate: "18 Sep", maxPoints: 10 },
  { id: "hw-4", title: "HW 04 - Basis & Dimension", dueDate: "25 Sep", maxPoints: 10 },
];

// Helper to generate realistic or DB-backed grid rows for any list of students
export function generateAttendanceGrid(
  students: Student[],
  sessions: LectureSession[] = DEFAULT_SESSIONS,
  dbRecords?: StudentLectureRecord[]
): StudentAttendanceRow[] {
  const recordsMap = new Map<number, StudentLectureRecord>();
  if (dbRecords) {
    dbRecords.forEach((r) => recordsMap.set(r.student_id, r));
  }

  return students.map((student, idx) => {
    const records: Record<string, AttendanceRecord> = {};
    let attended = 0;

    sessions.forEach((session, sIdx) => {
      let status: AttendanceRecord["status"] = "Present";

      if (dbRecords !== undefined) {
        const dbRecord = recordsMap.get(student.id);
        if (dbRecord && dbRecord.attendance) {
          const att = dbRecord.attendance;
          if (
            att === "Present" ||
            att === "Late" ||
            att === "Absent" ||
            att === "Excused"
          ) {
            status = att;
          }
        }
      } else {
        // Fallback to deterministic variation
        const seed = (student.id * 17 + sIdx * 31 + idx * 7) % 100;
        if (seed < 75) {
          status = "Present";
        } else if (seed < 88) {
          status = "Late";
        } else if (seed < 95) {
          status = "Excused";
        } else {
          status = "Absent";
        }
      }

      if (status === "Present") {
        attended += 1;
      } else if (status === "Late") {
        attended += 0.8;
      } else if (status === "Excused") {
        attended += 1;
      }

      records[session.id] = {
        sessionId: session.id,
        status,
        time: status === "Late" ? "10:15 AM" : undefined,
      };
    });

    const rate =
      sessions.length > 0
        ? Math.round((attended / sessions.length) * 100)
        : 100;

    return {
      student,
      records,
      totalAttended: Math.round(attended),
      attendanceRate: rate,
    };
  });
}

export function generateQuizGrid(
  students: Student[],
  quizzes: Quiz[] = DEFAULT_QUIZZES,
  dbRecords?: StudentLectureRecord[]
): StudentQuizRow[] {
  const recordsMap = new Map<number, StudentLectureRecord>();
  if (dbRecords) {
    dbRecords.forEach((r) => recordsMap.set(r.student_id, r));
  }

  return students.map((student, idx) => {
    const scores: Record<string, QuizScore> = {};
    let totalScore = 0;
    let maxTotalScore = 0;

    quizzes.forEach((quiz, qIdx) => {
      maxTotalScore += quiz.maxScore;

      if (dbRecords !== undefined) {
        const dbRecord = recordsMap.get(student.id);
        if (dbRecord && dbRecord.quiz != null) {
          scores[quiz.id] = { quizId: quiz.id, score: dbRecord.quiz };
          totalScore += dbRecord.quiz;
        } else {
          scores[quiz.id] = { quizId: quiz.id, score: null };
        }
      } else {
        const seed = (student.id * 23 + qIdx * 41 + idx * 13) % 100;
        if (seed < 5) {
          scores[quiz.id] = { quizId: quiz.id, score: null };
        } else {
          const pct = 0.7 + (seed / 100) * 0.3;
          const score = Math.min(quiz.maxScore, Math.round(quiz.maxScore * pct));
          scores[quiz.id] = { quizId: quiz.id, score };
          totalScore += score;
        }
      }
    });

    const avgPct =
      maxTotalScore > 0
        ? Math.round((totalScore / maxTotalScore) * 100)
        : 100;

    let letterGrade = "A";
    if (avgPct >= 90) letterGrade = "A+";
    else if (avgPct >= 85) letterGrade = "A";
    else if (avgPct >= 80) letterGrade = "B+";
    else if (avgPct >= 75) letterGrade = "B";
    else if (avgPct >= 65) letterGrade = "C";
    else letterGrade = "D";

    return {
      student,
      scores,
      totalScore,
      maxTotalScore,
      averagePercentage: avgPct,
      letterGrade,
    };
  });
}

export function generateHomeworkGrid(
  students: Student[],
  assignments: HomeworkAssignment[] = DEFAULT_ASSIGNMENTS,
  dbRecords?: StudentLectureRecord[]
): StudentHomeworkRow[] {
  const recordsMap = new Map<number, StudentLectureRecord>();
  if (dbRecords) {
    dbRecords.forEach((r) => recordsMap.set(r.student_id, r));
  }

  return students.map((student, idx) => {
    const submissions: Record<string, HomeworkSubmission> = {};
    let completedCount = 0;

    assignments.forEach((assignment, aIdx) => {
      if (dbRecords !== undefined) {
        const dbRecord = recordsMap.get(student.id);
        if (dbRecord && dbRecord.homework != null) {
          const points = dbRecord.homework;
          let status: HomeworkSubmission["status"] = "Graded";
          if (points >= 8) {
            status = "Graded";
            completedCount += 1;
          } else if (points >= 5) {
            status = "Late";
            completedCount += 1;
          } else if (points > 0) {
            status = "Submitted";
            completedCount += 1;
          } else {
            status = "Missing";
          }
          submissions[assignment.id] = {
            assignmentId: assignment.id,
            status,
            points,
          };
        } else {
          submissions[assignment.id] = {
            assignmentId: assignment.id,
            status: "Missing",
            points: 0,
          };
        }
      } else {
        const seed = (student.id * 19 + aIdx * 37 + idx * 11) % 100;
        let status: HomeworkSubmission["status"] = "Graded";
        let points = assignment.maxPoints;

        if (seed < 70) {
          status = "Graded";
          points = assignment.maxPoints;
          completedCount += 1;
        } else if (seed < 85) {
          status = "Submitted";
          completedCount += 1;
        } else if (seed < 93) {
          status = "Late";
          points = assignment.maxPoints - 2;
          completedCount += 1;
        } else {
          status = "Missing";
          points = 0;
        }

        submissions[assignment.id] = {
          assignmentId: assignment.id,
          status,
          points,
        };
      }
    });

    const completionRate =
      assignments.length > 0
        ? Math.round((completedCount / assignments.length) * 100)
        : 100;

    return {
      student,
      submissions,
      completedCount,
      totalAssignments: assignments.length,
      completionRate,
    };
  });
}
