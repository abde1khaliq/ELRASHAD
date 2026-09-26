"use client";

import { useState } from "react";
import {
  Box,
  Flex,
  Text,
  Button,
  Spinner,
  Input,
} from "@chakra-ui/react";
import {
  X,
  UserCheck,
  CalendarCheck,
  GraduationCap,
  BookOpen,
} from "lucide-react";
import { clientProxy } from "@/lib/client-proxy";
import { Student } from "@/types/student";
import { StudentLectureRecord } from "@/types/student-lecture-record";
import { LectureSession } from "@/types/dashboard-grid";

interface RecordLectureStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  lecture: LectureSession;
  groupStudents: Student[];
  initialStudentId?: number;
  existingRecords: StudentLectureRecord[];
  onRecordSaved: (record: StudentLectureRecord) => void;
}

export default function RecordLectureStudentModal({
  isOpen,
  onClose,
  lecture,
  groupStudents,
  initialStudentId,
  existingRecords,
  onRecordSaved,
}: RecordLectureStudentModalProps) {
  const [selectedStudentId, setSelectedStudentId] = useState<number | "">("");
  const [attendanceStatus, setAttendanceStatus] = useState<string>("Present");
  const [quizScore, setQuizScore] = useState<string>("");
  const [homeworkScore, setHomeworkScore] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lectureDbId =
    lecture.rawId ??
    (typeof lecture.id === "number"
      ? lecture.id
      : parseInt(String(lecture.id).replace("lec-", ""), 10));

  const [prevModalState, setPrevModalState] = useState<{
    isOpen: boolean;
    initialStudentId?: number;
  }>({
    isOpen: false,
    initialStudentId: undefined,
  });

  if (
    prevModalState.isOpen !== isOpen ||
    prevModalState.initialStudentId !== initialStudentId
  ) {
    setPrevModalState({
      isOpen,
      initialStudentId,
    });

    const nextId =
      initialStudentId || (groupStudents.length > 0 ? groupStudents[0].id : "");
    setSelectedStudentId(nextId);

    if (nextId !== "" && typeof nextId === "number") {
      const existing = existingRecords.find((r) => r.student_id === nextId);
      if (existing) {
        setAttendanceStatus(existing.attendance || "Present");
        setQuizScore(existing.quiz != null ? String(existing.quiz) : "");
        setHomeworkScore(
          existing.homework != null ? String(existing.homework) : ""
        );
      } else {
        setAttendanceStatus("Present");
        setQuizScore("");
        setHomeworkScore("");
      }
    } else {
      setAttendanceStatus("Present");
      setQuizScore("");
      setHomeworkScore("");
    }
  }

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedStudentId === "" || typeof selectedStudentId !== "number") {
      setError("Please select a student");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const payload: {
      student_id: number;
      attendance?: string;
      quiz?: number;
      homework?: number;
    } = {
      student_id: selectedStudentId,
      attendance: attendanceStatus || undefined,
    };

    if (quizScore.trim() !== "") {
      const num = parseInt(quizScore.trim(), 10);
      if (isNaN(num)) {
        setError("Quiz score must be a valid number");
        setIsSubmitting(false);
        return;
      }
      payload.quiz = num;
    }

    if (homeworkScore.trim() !== "") {
      const num = parseInt(homeworkScore.trim(), 10);
      if (isNaN(num)) {
        setError("Homework score must be a valid number");
        setIsSubmitting(false);
        return;
      }
      payload.homework = num;
    }

    const res = await clientProxy<StudentLectureRecord>(
      `/api/lectures/${lectureDbId}/records`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );

    if (res.data) {
      onRecordSaved(res.data);
      setIsSubmitting(false);
      onClose();
    } else {
      setError(res.error || "Failed to save record");
      setIsSubmitting(false);
    }
  };

  return (
    <Box
      position="fixed"
      inset="0"
      zIndex="50"
      display="flex"
      alignItems="center"
      justifyContent="center"
      bg="rgba(0, 0, 0, 0.45)"
      backdropFilter="blur(3px)"
      p="16px"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <Box
        w="100%"
        maxW="460px"
        bg="var(--panel)"
        borderRadius="var(--radius-lg)"
        border="1px solid var(--border)"
        shadow="var(--shadow-lg)"
        overflow="hidden"
      >
        {/* Header */}
        <Flex
          h="52px"
          px="18px"
          align="center"
          justify="space-between"
          borderBottom="1px solid var(--border)"
          bg="var(--bg-subtle)"
        >
          <Flex align="center" gap="8px">
            <Box
              p="6px"
              borderRadius="var(--radius)"
              bg="var(--accent-soft)"
              color="var(--accent-text)"
            >
              <UserCheck size={16} />
            </Box>
            <Box>
              <Text
                fontWeight="600"
                fontSize="14px"
                color="var(--text)"
                lineHeight="1.2"
              >
                {initialStudentId ? "Edit Student Record" : "Add Student Record"}
              </Text>
              <Text fontSize="11px" color="var(--text-muted)">
                Lecture {lecture.number} · {lecture.title}
              </Text>
            </Box>
          </Flex>
          <Flex
            as="button"
            w="28px"
            h="28px"
            align="center"
            justify="center"
            borderRadius="var(--radius)"
            color="var(--text-muted)"
            cursor={isSubmitting ? "not-allowed" : "pointer"}
            onClick={isSubmitting ? undefined : onClose}
            _hover={{
              bg: "var(--bg-muted)",
              color: "var(--text)",
            }}
          >
            <X size={16} />
          </Flex>
        </Flex>

        {/* Form Body */}
        <Box as="form" onSubmit={handleSubmit} p="18px">
          {error && (
            <Box
              mb="14px"
              p="10px 12px"
              borderRadius="var(--radius)"
              bg="var(--bad-soft)"
              border="1px solid var(--bad)"
              color="var(--bad-text)"
              fontSize="12.5px"
            >
              {error}
            </Box>
          )}

          {/* Student Selector */}
          <Box mb="16px">
            <Text
              as="label"
              display="block"
              fontSize="12px"
              fontWeight="600"
              color="var(--text-secondary)"
              mb="6px"
            >
              Select Student <Text as="span" color="var(--bad)">*</Text>
            </Text>

            {groupStudents.length === 0 ? (
              <Text fontSize="12.5px" color="var(--text-muted)">
                No students enrolled in this group yet. Add students to the group first.
              </Text>
            ) : (
              <select
                style={{
                  width: "100%",
                  height: "36px",
                  paddingLeft: "10px",
                  paddingRight: "10px",
                  borderRadius: "var(--radius)",
                  backgroundColor: "var(--bg)",
                  fontSize: "13px",
                  color: "var(--text)",
                  border: "1px solid var(--border-strong)",
                  outline: "none",
                }}
                disabled={Boolean(initialStudentId)}
                value={selectedStudentId}
                onChange={(e) => {
                  const newId = Number(e.target.value);
                  setSelectedStudentId(newId);
                  if (error) setError(null);
                  if (newId && typeof newId === "number") {
                    const existing = existingRecords.find(
                      (r) => r.student_id === newId
                    );
                    if (existing) {
                      setAttendanceStatus(existing.attendance || "Present");
                      setQuizScore(
                        existing.quiz != null ? String(existing.quiz) : ""
                      );
                      setHomeworkScore(
                        existing.homework != null
                          ? String(existing.homework)
                          : ""
                      );
                    } else {
                      setAttendanceStatus("Present");
                      setQuizScore("");
                      setHomeworkScore("");
                    }
                  }
                }}
              >
                {groupStudents.map((s) => {
                  const hasRec = existingRecords.some((r) => r.student_id === s.id);
                  return (
                    <option key={s.id} value={s.id}>
                      {s.username} {s.code ? `(#${s.code})` : ""} {hasRec ? "✓ Recorded" : ""}
                    </option>
                  );
                })}
              </select>
            )}
          </Box>

          {/* Attendance Section */}
          <Box mb="16px">
            <Flex align="center" gap="6px" mb="6px">
              <CalendarCheck size={14} color="var(--accent)" />
              <Text fontSize="12px" fontWeight="600" color="var(--text-secondary)">
                Attendance Status
              </Text>
            </Flex>
            <Flex gap="6px" wrap="wrap">
              {[
                { value: "Present", label: "Present", color: "var(--ok)", bg: "var(--ok-soft)", text: "var(--ok-text)" },
                { value: "Late", label: "Late", color: "var(--warn)", bg: "var(--warn-soft)", text: "var(--warn-text)" },
                { value: "Absent", label: "Absent", color: "var(--bad)", bg: "var(--bad-soft)", text: "var(--bad-text)" },
                { value: "Excused", label: "Excused", color: "var(--accent)", bg: "var(--info-soft)", text: "var(--text-secondary)" },
              ].map((item) => {
                const isSelected = attendanceStatus === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setAttendanceStatus(item.value)}
                    style={{
                      flex: "1",
                      minWidth: "70px",
                      paddingTop: "7px",
                      paddingBottom: "7px",
                      paddingLeft: "8px",
                      paddingRight: "8px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: "var(--radius)",
                      border: "1px solid",
                      borderColor: isSelected ? item.color : "var(--border-strong)",
                      backgroundColor: isSelected ? item.bg : "var(--bg)",
                      color: isSelected ? item.text : "var(--text-secondary)",
                      fontWeight: isSelected ? 700 : 500,
                      fontSize: "11.5px",
                      cursor: "pointer",
                      transition: "all 0.12s ease",
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </Flex>
          </Box>

          {/* Quiz & Homework Row */}
          <Flex gap="12px" mb="16px" direction={{ base: "column", sm: "row" }}>
            {/* Quiz */}
            <Box flex="1">
              <Flex justify="space-between" align="center" mb="6px">
                <Flex align="center" gap="6px">
                  <GraduationCap size={14} color="var(--accent)" />
                  <Text fontSize="12px" fontWeight="600" color="var(--text-secondary)">
                    Quiz Score {lecture.quizTotal != null ? `(max ${lecture.quizTotal})` : ""}
                  </Text>
                </Flex>
                <Text fontSize="10.5px" color="var(--text-muted)">
                  Optional
                </Text>
              </Flex>
              <Input
                type="number"
                min="0"
                max={lecture.quizTotal != null ? lecture.quizTotal : undefined}
                w="100%"
                h="36px"
                px="12px"
                borderRadius="var(--radius)"
                borderColor="var(--border-strong)"
                bg="var(--bg)"
                fontSize="13px"
                color="var(--text)"
                placeholder={
                  lecture.quizTotal != null
                    ? `e.g. ${Math.min(10, lecture.quizTotal)}`
                    : "e.g. 8"
                }
                value={quizScore}
                onChange={(e) => {
                  setQuizScore(e.target.value);
                  if (error) setError(null);
                }}
                _focus={{
                  outline: "none",
                  borderColor: "var(--accent)",
                  boxShadow: "0 0 0 1px var(--accent)",
                }}
              />
            </Box>

            {/* Homework */}
            <Box flex="1">
              <Flex justify="space-between" align="center" mb="6px">
                <Flex align="center" gap="6px">
                  <BookOpen size={14} color="var(--accent)" />
                  <Text fontSize="12px" fontWeight="600" color="var(--text-secondary)">
                    Homework (%)
                  </Text>
                </Flex>
                <Text fontSize="10.5px" color="var(--text-muted)">
                  Optional
                </Text>
              </Flex>
              <Input
                type="number"
                min="0"
                max="100"
                w="100%"
                h="36px"
                px="12px"
                borderRadius="var(--radius)"
                borderColor="var(--border-strong)"
                bg="var(--bg)"
                fontSize="13px"
                color="var(--text)"
                placeholder="e.g. 85 (%)"
                value={homeworkScore}
                onChange={(e) => {
                  setHomeworkScore(e.target.value);
                  if (error) setError(null);
                }}
                _focus={{
                  outline: "none",
                  borderColor: "var(--accent)",
                  boxShadow: "0 0 0 1px var(--accent)",
                }}
              />
            </Box>
          </Flex>

          <Text fontSize="11px" color="var(--text-muted)" mb="16px">
            💡 Fields left blank will remain empty in the table until updated.
          </Text>

          {/* Footer */}
          <Flex justify="flex-end" gap="10px" pt="6px">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSubmitting}
              onClick={onClose}
              h="32px"
              px="14px"
              fontSize="12.5px"
              fontWeight="500"
              borderRadius="var(--radius)"
              borderColor="var(--border-strong)"
              color="var(--text-secondary)"
              _hover={{
                bg: "var(--bg-muted)",
                color: "var(--text)",
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting || groupStudents.length === 0}
              h="32px"
              px="16px"
              fontSize="12.5px"
              fontWeight="600"
              borderRadius="var(--radius)"
              bg="var(--accent)"
              color="#ffffff"
              _hover={{
                bg: "var(--accent-hover)",
              }}
            >
              {isSubmitting ? (
                <Flex align="center" gap="6px">
                  <Spinner size="xs" color="currentColor" borderWidth="2px" />
                  <Text>Saving...</Text>
                </Flex>
              ) : (
                "Save Record"
              )}
            </Button>
          </Flex>
        </Box>
      </Box>
    </Box>
  );
}
