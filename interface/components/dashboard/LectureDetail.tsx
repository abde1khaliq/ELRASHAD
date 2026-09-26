"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Flex,
  Input,
  Spinner,
  Text,
} from "@chakra-ui/react";
import {
  ArrowLeft,
  Calendar,
  Edit2,
  GraduationCap,
  Plus,
  Sparkles,
} from "lucide-react";
import { LectureSession } from "@/types/dashboard-grid";
import { Student } from "@/types/student";
import { StudentLectureRecord } from "@/types/student-lecture-record";
import { clientProxy } from "@/lib/client-proxy";
import LectureRecordsTable from "./LectureRecordsTable";
import RecordLectureStudentModal from "@/components/modals/RecordLectureStudentModal";

interface LectureDetailProps {
  lecture: LectureSession;
  students: Student[];
  onBack: () => void;
}

export default function LectureDetail({
  lecture,
  students,
  onBack,
}: LectureDetailProps) {
  const [records, setRecords] = useState<StudentLectureRecord[]>([]);
  const [isLoadingRecords, setIsLoadingRecords] = useState(false);
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<number | undefined>(
    undefined
  );

  const [quizTotal, setQuizTotal] = useState<number | null>(
    lecture.quizTotal ?? null
  );
  const [isEditingQuizTotal, setIsEditingQuizTotal] = useState(false);
  const [quizTotalInput, setQuizTotalInput] = useState<string>(
    lecture.quizTotal != null ? String(lecture.quizTotal) : ""
  );
  const [isSavingQuizTotal, setIsSavingQuizTotal] = useState(false);

  const lectureDbId =
    lecture.rawId ??
    (typeof lecture.id === "number"
      ? lecture.id
      : parseInt(String(lecture.id).replace("lec-", ""), 10));

  const currentQuizTotal = lecture.quizTotal ?? null;
  const [prevLectureQuizTotal, setPrevLectureQuizTotal] = useState(
    currentQuizTotal
  );
  if (currentQuizTotal !== prevLectureQuizTotal) {
    setPrevLectureQuizTotal(currentQuizTotal);
    setQuizTotal(currentQuizTotal);
    setQuizTotalInput(
      currentQuizTotal != null ? String(currentQuizTotal) : ""
    );
  }

  useEffect(() => {
    if (!lectureDbId || isNaN(lectureDbId)) return;

    let isMounted = true;
    async function fetchRecords() {
      setIsLoadingRecords(true);
      const res = await clientProxy<StudentLectureRecord[]>(
        `/api/lectures/${lectureDbId}/records`
      );
      if (isMounted) {
        if (res.data && Array.isArray(res.data)) {
          setRecords(res.data);
        } else {
          setRecords([]);
        }
        setIsLoadingRecords(false);
      }
    }

    fetchRecords();

    return () => {
      isMounted = false;
    };
  }, [lectureDbId]);

  // Filter students to ONLY those with a student_lecture_record for this lecture
  const recordedStudentIds = useMemo(() => {
    return new Set(records.map((r) => r.student_id));
  }, [records]);

  const recordedStudents = useMemo(() => {
    return students.filter((s) => recordedStudentIds.has(s.id));
  }, [students, recordedStudentIds]);

  const handleRecordSaved = (newOrUpdatedRecord: StudentLectureRecord) => {
    setRecords((prev) => {
      const exists = prev.some(
        (r) => r.student_id === newOrUpdatedRecord.student_id
      );
      if (exists) {
        return prev.map((r) =>
          r.student_id === newOrUpdatedRecord.student_id
            ? newOrUpdatedRecord
            : r
        );
      }
      return [...prev, newOrUpdatedRecord];
    });
  };

  const handleSaveQuizTotal = async () => {
    setIsSavingQuizTotal(true);
    let parsed: number | null = null;
    if (quizTotalInput.trim() !== "") {
      const num = parseInt(quizTotalInput.trim(), 10);
      if (!isNaN(num) && num > 0) {
        parsed = num;
      }
    }

    const res = await clientProxy<{ id: number; quiz_total: number | null }>(
      `/api/lectures/${lectureDbId}/quiz-total`,
      {
        method: "PATCH",
        body: JSON.stringify({ quiz_total: parsed }),
      }
    );

    if (res.data || res.status === 200) {
      setQuizTotal(parsed);
      setIsEditingQuizTotal(false);
    }
    setIsSavingQuizTotal(false);
  };

  const handleOpenAdd = () => {
    setEditingStudentId(undefined);
    setIsRecordModalOpen(true);
  };

  const handleOpenEdit = (studentId: number) => {
    setEditingStudentId(studentId);
    setIsRecordModalOpen(true);
  };

  const currentLectureSession: LectureSession = useMemo(
    () => ({
      ...lecture,
      quizTotal,
    }),
    [lecture, quizTotal]
  );

  return (
    <Box>
      {/* Back Button and Lecture Header Banner */}
      <Box
        p={{ base: "14px", sm: "18px 20px" }}
        mb="20px"
        bg="var(--panel)"
        border="1px solid var(--border)"
        borderRadius="var(--radius-md)"
        shadow="var(--shadow-sm)"
      >
        <Flex
          as="button"
          onClick={onBack}
          align="center"
          gap="6px"
          mb="14px"
          fontSize="12.5px"
          fontWeight="600"
          color="var(--accent)"
          cursor="pointer"
          w="fit-content"
          transition="transform 0.12s ease"
          _hover={{
            textDecoration: "underline",
            transform: "translateX(-2px)",
          }}
        >
          <ArrowLeft size={14} />
          Back to all lectures
        </Flex>

        <Flex
          justify="space-between"
          align={{ base: "flex-start", sm: "center" }}
          direction={{ base: "column", sm: "row" }}
          gap="12px"
        >
          <Box>
            <Flex align="center" gap="8px" mb="6px" wrap="wrap">
              <Box
                as="span"
                px="8px"
                py="2px"
                fontSize="11.5px"
                fontWeight="700"
                fontFamily="var(--font-mono)"
                borderRadius="var(--radius-sm)"
                bg="var(--accent-soft)"
                color="var(--accent-text)"
                border="1px solid var(--accent-border)"
                display="inline-flex"
                alignItems="center"
                gap="4px"
              >
                <Sparkles size={11} />
                Lecture {lecture.number}
              </Box>

              <Flex
                align="center"
                gap="4px"
                fontSize="12px"
                color="var(--text-muted)"
              >
                <Calendar size={13} />
                <Text fontFamily="var(--font-mono)">{lecture.date}</Text>
              </Flex>

              {/* Inline Quiz Total Badge / Editor */}
              {isEditingQuizTotal ? (
                <Flex align="center" gap="4px" ml="4px" wrap="wrap">
                  <Input
                    type="number"
                    min="1"
                    w="76px"
                    h="26px"
                    px="6px"
                    fontSize="11.5px"
                    fontFamily="var(--font-mono)"
                    borderRadius="var(--radius-sm)"
                    borderColor="var(--accent)"
                    bg="var(--bg)"
                    placeholder="Total"
                    value={quizTotalInput}
                    onChange={(e) => setQuizTotalInput(e.target.value)}
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveQuizTotal();
                      if (e.key === "Escape") setIsEditingQuizTotal(false);
                    }}
                  />
                  <Button
                    size="xs"
                    h="26px"
                    px="8px"
                    fontSize="11px"
                    fontWeight="600"
                    bg="var(--accent)"
                    color="#ffffff"
                    borderRadius="var(--radius-sm)"
                    onClick={handleSaveQuizTotal}
                    disabled={isSavingQuizTotal}
                    _hover={{ bg: "var(--accent-hover)" }}
                  >
                    Save
                  </Button>
                  <Button
                    size="xs"
                    h="26px"
                    px="6px"
                    fontSize="11px"
                    variant="ghost"
                    borderRadius="var(--radius-sm)"
                    onClick={() => setIsEditingQuizTotal(false)}
                  >
                    Cancel
                  </Button>
                </Flex>
              ) : (
                <Flex
                  as="button"
                  onClick={() => {
                    setQuizTotalInput(
                      quizTotal != null ? String(quizTotal) : ""
                    );
                    setIsEditingQuizTotal(true);
                  }}
                  align="center"
                  gap="4px"
                  px="8px"
                  py="2px"
                  fontSize="11px"
                  fontWeight="600"
                  borderRadius="var(--radius-sm)"
                  border="1px solid"
                  borderColor={
                    quizTotal != null
                      ? "var(--accent-border)"
                      : "var(--border-strong)"
                  }
                  bg={
                    quizTotal != null
                      ? "var(--accent-soft)"
                      : "var(--bg-muted)"
                  }
                  color={
                    quizTotal != null
                      ? "var(--accent-text)"
                      : "var(--text-secondary)"
                  }
                  cursor="pointer"
                  title="Click to edit Quiz Total Points"
                  transition="all 0.12s ease"
                  _hover={{
                    borderColor: "var(--accent)",
                    color: "var(--accent)",
                  }}
                >
                  <GraduationCap size={11} />
                  {quizTotal != null
                    ? `Quiz Total: ${quizTotal} pts`
                    : "+ Set Quiz Total"}
                  <Edit2 size={10} style={{ opacity: 0.7 }} />
                </Flex>
              )}
            </Flex>

            <Text fontSize={{ base: "16px", sm: "18px" }} fontWeight="700" color="var(--text)">
              {lecture.title}
            </Text>
          </Box>

          <Flex
            align={{ base: "stretch", sm: "center" }}
            direction={{ base: "column", sm: "row" }}
            gap={{ base: "8px", sm: "14px" }}
            w={{ base: "100%", sm: "auto" }}
          >
            <Text fontSize="12.5px" color="var(--text-secondary)">
              <Text as="span" fontWeight="700" color="var(--text)">
                {recordedStudents.length}
              </Text>{" "}
              of {students.length} student{students.length === 1 ? "" : "s"} in lecture
            </Text>

            {students.length > 0 && (
              <Button
                size="sm"
                h="34px"
                px="15px"
                fontSize="12.5px"
                fontWeight="600"
                borderRadius="var(--radius)"
                bg="var(--accent)"
                color="#ffffff"
                cursor="pointer"
                w={{ base: "100%", sm: "auto" }}
                onClick={handleOpenAdd}
                _hover={{
                  bg: "var(--accent-hover)",
                }}
              >
                <Plus size={14} style={{ marginRight: "6px" }} />
                Add Student to Lecture
              </Button>
            )}
          </Flex>
        </Flex>
      </Box>

      {/* Unified Table Content */}
      {isLoadingRecords ? (
        <Flex justify="center" align="center" minH="240px">
          <Spinner size="md" color="var(--accent)" borderWidth="2.5px" />
        </Flex>
      ) : (
        <LectureRecordsTable
          students={recordedStudents}
          records={records}
          onEditRecord={handleOpenEdit}
          quizTotal={quizTotal}
        />
      )}

      {/* Record Student Modal */}
      <RecordLectureStudentModal
        isOpen={isRecordModalOpen}
        onClose={() => {
          setIsRecordModalOpen(false);
          setEditingStudentId(undefined);
        }}
        lecture={currentLectureSession}
        groupStudents={students}
        initialStudentId={editingStudentId}
        existingRecords={records}
        onRecordSaved={handleRecordSaved}
      />
    </Box>
  );
}
