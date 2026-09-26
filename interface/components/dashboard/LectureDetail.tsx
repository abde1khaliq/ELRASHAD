"use client";

import { useMemo, useState } from "react";
import {
  Box,
  Flex,
  Text,
} from "@chakra-ui/react";
import {
  ArrowLeft,
  CalendarCheck,
  GraduationCap,
  BookOpen,
  Calendar,
} from "lucide-react";
import {
  LectureSession,
  LectureSubTab,
  DEFAULT_QUIZZES,
  DEFAULT_ASSIGNMENTS,
} from "@/types/dashboard-grid";
import { Student } from "@/types/student";
import AttendanceTable from "./AttendanceTable";
import QuizTable from "./QuizTable";
import HomeworkTable from "./HomeworkTable";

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
  const [activeSubTab, setActiveSubTab] = useState<LectureSubTab>("attendance");

  // Determine matching quiz and homework based on lecture index
  const matchingQuiz = useMemo(() => {
    const idx = lecture.number - 1;
    return idx >= 0 && idx < DEFAULT_QUIZZES.length ? DEFAULT_QUIZZES[idx] : null;
  }, [lecture.number]);

  const matchingAssignment = useMemo(() => {
    const idx = lecture.number - 1;
    return idx >= 0 && idx < DEFAULT_ASSIGNMENTS.length
      ? DEFAULT_ASSIGNMENTS[idx]
      : null;
  }, [lecture.number]);

  const subTabs: { id: LectureSubTab; label: string; icon: typeof CalendarCheck; badge?: string }[] = [
    {
      id: "attendance",
      label: "Attendance",
      icon: CalendarCheck,
      badge: "1 session",
    },
    {
      id: "quiz",
      label: "Quiz",
      icon: GraduationCap,
      badge: matchingQuiz ? `${matchingQuiz.maxScore} pts` : undefined,
    },
    {
      id: "homework",
      label: "Homework",
      icon: BookOpen,
      badge: matchingAssignment ? `${matchingAssignment.maxPoints} pts` : undefined,
    },
  ];

  return (
    <Box>
      {/* Back Button and Lecture Header Banner */}
      <Box
        p="18px 20px"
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
            <Flex align="center" gap="8px" mb="4px">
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
              >
                Lecture {lecture.number}
              </Box>
              <Flex align="center" gap="4px" fontSize="12px" color="var(--text-muted)">
                <Calendar size={13} />
                <Text fontFamily="var(--font-mono)">{lecture.date}</Text>
              </Flex>
            </Flex>
            <Text fontSize="18px" fontWeight="700" color="var(--text)">
              {lecture.title}
            </Text>
          </Box>

          <Text fontSize="12.5px" color="var(--text-secondary)">
            <Text as="span" fontWeight="600" color="var(--text)">
              {students.length}
            </Text>{" "}
            Student{students.length === 1 ? "" : "s"} enrolled
          </Text>
        </Flex>
      </Box>

      {/* Sub-Tabs Selector */}
      <Box borderBottom="1px solid var(--border)" mb="20px">
        <Flex gap="6px" overflowX="auto" pb="1px" scrollbarWidth="none">
          {subTabs.map((tab) => {
            const isActive = activeSubTab === tab.id;
            const Icon = tab.icon;

            return (
              <Flex
                key={tab.id}
                as="button"
                onClick={() => setActiveSubTab(tab.id)}
                align="center"
                gap="8px"
                px="14px"
                py="9px"
                position="relative"
                fontSize="13px"
                fontWeight={isActive ? "600" : "500"}
                color={isActive ? "var(--text)" : "var(--text-secondary)"}
                borderBottom="2px solid"
                borderColor={isActive ? "var(--accent)" : "transparent"}
                cursor="pointer"
                transition="all 0.15s ease"
                _hover={{
                  color: "var(--text)",
                  bg: isActive ? "transparent" : "var(--bg-muted)",
                  borderRadius: isActive ? "0" : "var(--radius-sm)",
                }}
              >
                <Icon
                  size={15}
                  strokeWidth={isActive ? 2.2 : 1.8}
                  color={isActive ? "var(--accent)" : "currentColor"}
                />
                <Text whiteSpace="nowrap">{tab.label}</Text>
                {tab.badge && (
                  <Box
                    as="span"
                    px="6px"
                    py="1px"
                    fontSize="10.5px"
                    fontWeight="600"
                    fontFamily="var(--font-mono)"
                    borderRadius="999px"
                    bg={isActive ? "var(--accent-soft)" : "var(--bg-muted)"}
                    color={isActive ? "var(--accent-text)" : "var(--text-muted)"}
                    border="1px solid"
                    borderColor={
                      isActive ? "var(--accent-border)" : "var(--border)"
                    }
                  >
                    {tab.badge}
                  </Box>
                )}
              </Flex>
            );
          })}
        </Flex>
      </Box>

      {/* Sub-Tab Content */}
      {activeSubTab === "attendance" && (
        <AttendanceTable students={students} sessions={[lecture]} />
      )}

      {activeSubTab === "quiz" && (
        <>
          {matchingQuiz ? (
            <QuizTable students={students} quizzes={[matchingQuiz]} />
          ) : (
            <Box
              py="56px"
              textAlign="center"
              border="1px dashed var(--border)"
              borderRadius="var(--radius-md)"
              bg="var(--panel)"
            >
              <GraduationCap
                size={32}
                style={{ margin: "0 auto 12px", opacity: 0.4 }}
              />
              <Text fontSize="14px" fontWeight="600" color="var(--text)">
                No Quiz for Lecture {lecture.number}
              </Text>
              <Text fontSize="12px" color="var(--text-muted)" mt="4px">
                Quizzes are currently configured for earlier lecture sessions.
              </Text>
            </Box>
          )}
        </>
      )}

      {activeSubTab === "homework" && (
        <>
          {matchingAssignment ? (
            <HomeworkTable students={students} assignments={[matchingAssignment]} />
          ) : (
            <Box
              py="56px"
              textAlign="center"
              border="1px dashed var(--border)"
              borderRadius="var(--radius-md)"
              bg="var(--panel)"
            >
              <BookOpen
                size={32}
                style={{ margin: "0 auto 12px", opacity: 0.4 }}
              />
              <Text fontSize="14px" fontWeight="600" color="var(--text)">
                No Homework for Lecture {lecture.number}
              </Text>
              <Text fontSize="12px" color="var(--text-muted)" mt="4px">
                Homework assignments are currently configured for earlier lecture sessions.
              </Text>
            </Box>
          )}
        </>
      )}
    </Box>
  );
}
