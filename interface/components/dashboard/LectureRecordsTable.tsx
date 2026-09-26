"use client";

import { useMemo, useState } from "react";
import {
  Box,
  Flex,
  Grid,
  GridItem,
  Image,
  Input,
  Text,
} from "@chakra-ui/react";
import {
  Search,
  Users,
  Edit2,
  CalendarCheck,
  GraduationCap,
  BookOpen,
} from "lucide-react";
import { Student } from "@/types/student";
import { StudentLectureRecord } from "@/types/student-lecture-record";
import { DEFAULT_PROFILE_PICTURE } from "@/lib/constants";

interface LectureRecordsTableProps {
  students: Student[];
  records: StudentLectureRecord[];
  onEditRecord: (studentId: number) => void;
  quizTotal?: number | null;
}

export default function LectureRecordsTable({
  students,
  records,
  onEditRecord,
  quizTotal,
}: LectureRecordsTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const recordsMap = useMemo(() => {
    const map = new Map<number, StudentLectureRecord>();
    records.forEach((r) => map.set(r.student_id, r));
    return map;
  }, [records]);

  const rows = useMemo(() => {
    return students.map((student) => {
      const record = recordsMap.get(student.id);
      return {
        student,
        record,
        attendance: record?.attendance || null,
        quiz: record?.quiz != null ? record.quiz : null,
        homework: record?.homework != null ? record.homework : null,
      };
    });
  }, [students, recordsMap]);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      // Status filter
      if (statusFilter !== "All") {
        if (row.attendance !== statusFilter) return false;
      }

      // Search query
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        row.student.username.toLowerCase().includes(q) ||
        (row.student.code != null &&
          String(row.student.code).toLowerCase().includes(q)) ||
        (row.student.phone_number &&
          row.student.phone_number.toLowerCase().includes(q))
      );
    });
  }, [rows, statusFilter, searchQuery]);

  const columnTemplate = "44px minmax(220px, 2fr) 140px 140px 140px 60px";

  const renderAttendanceCell = (status: string | null) => {
    if (!status) {
      return (
        <Flex w="100%" h="100%" minH="50px" align="center" justify="center">
          <Text color="var(--text-muted)" fontSize="13px" fontFamily="var(--font-mono)">
            —
          </Text>
        </Flex>
      );
    }

    let bg = "var(--bg-muted)";
    let color = "var(--text-secondary)";

    if (status === "Present") {
      bg = "var(--ok-soft)";
      color = "var(--ok-text)";
    } else if (status === "Late") {
      bg = "var(--warn-soft)";
      color = "var(--warn-text)";
    } else if (status === "Absent") {
      bg = "var(--bad-soft)";
      color = "var(--bad-text)";
    } else if (status === "Excused") {
      bg = "var(--info-soft)";
      color = "var(--info-text)";
    }

    return (
      <Flex
        w="100%"
        h="100%"
        minH="50px"
        align="center"
        justify="center"
        bg={bg}
        color={color}
        fontWeight="600"
        fontSize="12.5px"
        letterSpacing="0.01em"
        transition="background 0.15s ease, color 0.15s ease"
      >
        {status}
      </Flex>
    );
  };

  const renderQuizCell = (quiz: number | null) => {
    if (quiz == null) {
      return (
        <Flex w="100%" h="100%" minH="50px" align="center" justify="center">
          <Text color="var(--text-muted)" fontSize="13px" fontFamily="var(--font-mono)">
            —
          </Text>
        </Flex>
      );
    }

    let displayText = `${quiz}`;
    let bg = "var(--accent-soft)";
    let color = "var(--accent-text)";

    if (quizTotal != null && quizTotal > 0) {
      displayText = `${quiz}/${quizTotal}`;
      const pct = (quiz / quizTotal) * 100;
      if (pct >= 80) {
        bg = "var(--ok-soft)";
        color = "var(--ok-text)";
      } else if (pct >= 50) {
        bg = "var(--warn-soft)";
        color = "var(--warn-text)";
      } else {
        bg = "var(--bad-soft)";
        color = "var(--bad-text)";
      }
    }

    return (
      <Flex
        w="100%"
        h="100%"
        minH="50px"
        align="center"
        justify="center"
        bg={bg}
        color={color}
        fontWeight="700"
        fontFamily="var(--font-mono)"
        fontSize="13px"
        transition="background 0.15s ease, color 0.15s ease"
      >
        {displayText}
      </Flex>
    );
  };

  const renderHomeworkCell = (hw: number | null) => {
    if (hw == null) {
      return (
        <Flex w="100%" h="100%" minH="50px" align="center" justify="center">
          <Text color="var(--text-muted)" fontSize="13px" fontFamily="var(--font-mono)">
            —
          </Text>
        </Flex>
      );
    }

    let bg = "var(--ok-soft)";
    let color = "var(--ok-text)";

    if (hw >= 80) {
      bg = "var(--ok-soft)";
      color = "var(--ok-text)";
    } else if (hw >= 50) {
      bg = "var(--warn-soft)";
      color = "var(--warn-text)";
    } else {
      bg = "var(--bad-soft)";
      color = "var(--bad-text)";
    }

    return (
      <Flex
        w="100%"
        h="100%"
        minH="50px"
        align="center"
        justify="center"
        bg={bg}
        color={color}
        fontWeight="700"
        fontFamily="var(--font-mono)"
        fontSize="13px"
        transition="background 0.15s ease, color 0.15s ease"
      >
        {hw}%
      </Flex>
    );
  };

  return (
    <Box>
      {/* Controls Bar */}
      <Flex
        justify="space-between"
        align="center"
        gap="12px"
        mb="14px"
        wrap="wrap"
      >
        <Flex align="center" gap="10px" flex="1" wrap="wrap">
          {/* Search Input */}
          <Flex
            align="center"
            w={{ base: "100%", sm: "240px" }}
            h="34px"
            px="10px"
            borderRadius="var(--radius)"
            border="1px solid var(--border-strong)"
            bg="var(--panel)"
            gap="8px"
            _focusWithin={{
              borderColor: "var(--accent)",
              shadow: "0 0 0 1px var(--accent)",
            }}
          >
            <Search size={14} color="var(--text-muted)" />
            <Input
              placeholder="Search student..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              border="none"
              p="0"
              h="100%"
              fontSize="12.5px"
              outline="none"
              bg="transparent"
              _placeholder={{ color: "var(--text-muted)" }}
            />
          </Flex>

          {/* Status Filter */}
          <Flex
            align="center"
            bg="var(--bg-muted)"
            p="2px"
            borderRadius="var(--radius)"
            gap="2px"
            overflowX="auto"
          >
            {["All", "Present", "Late", "Absent", "Excused"].map((status) => {
              const active = statusFilter === status;
              return (
                <Flex
                  key={status}
                  as="button"
                  onClick={() => setStatusFilter(status)}
                  px="10px"
                  py="4px"
                  borderRadius="var(--radius-sm)"
                  fontSize="11.5px"
                  fontWeight={active ? "600" : "500"}
                  bg={active ? "var(--panel)" : "transparent"}
                  color={active ? "var(--text)" : "var(--text-secondary)"}
                  shadow={active ? "var(--shadow-sm)" : "none"}
                  transition="all 0.12s ease"
                  cursor="pointer"
                  whiteSpace="nowrap"
                  _hover={{
                    color: "var(--text)",
                  }}
                >
                  {status}
                </Flex>
              );
            })}
          </Flex>
        </Flex>

        <Text fontSize="12px" color="var(--text-secondary)">
          Showing <Text as="span" fontWeight="700" color="var(--text)">{filteredRows.length}</Text> of {students.length} student records
        </Text>
      </Flex>

      {/* Unified Table */}
      <Box
        border="1px solid var(--border)"
        borderRadius="var(--radius-md)"
        bg="var(--panel)"
        shadow="var(--shadow-sm)"
        overflow="hidden"
      >
        <Box overflowX="auto">
          <Box minW="720px">
            {/* Table Header */}
            <Grid
              templateColumns={columnTemplate}
              bg="var(--bg-subtle)"
              minH="40px"
              borderBottom="1px solid var(--border)"
              alignItems="center"
              color="var(--text-secondary)"
              fontWeight="600"
              fontSize="11.5px"
            >
              <GridItem
                h="100%"
                display="flex"
                alignItems="center"
                justifyContent="center"
                borderRight="1px solid var(--grid-line)"
              >
                #
              </GridItem>

              <GridItem
                h="100%"
                display="flex"
                alignItems="center"
                px="14px"
                borderRight="1px solid var(--grid-line)"
              >
                Student
              </GridItem>

              <GridItem
                h="100%"
                display="flex"
                alignItems="center"
                justifyContent="center"
                gap="6px"
                px="10px"
                borderRight="1px solid var(--grid-line)"
              >
                <CalendarCheck size={13} color="var(--accent)" />
                Attendance
              </GridItem>

              <GridItem
                h="100%"
                display="flex"
                alignItems="center"
                justifyContent="center"
                gap="6px"
                px="10px"
                borderRight="1px solid var(--grid-line)"
              >
                <GraduationCap size={13} color="var(--accent)" />
                Quiz Score {quizTotal != null ? `(${quizTotal})` : ""}
              </GridItem>

              <GridItem
                h="100%"
                display="flex"
                alignItems="center"
                justifyContent="center"
                gap="6px"
                px="10px"
                borderRight="1px solid var(--grid-line)"
              >
                <BookOpen size={13} color="var(--accent)" />
                Homework (%)
              </GridItem>

              <GridItem
                h="100%"
                display="flex"
                alignItems="center"
                justifyContent="center"
                px="8px"
              >
                Action
              </GridItem>
            </Grid>

            {/* Table Body */}
            {filteredRows.length === 0 ? (
              <Box py="48px" textAlign="center" color="var(--text-muted)">
                <Users
                  size={28}
                  style={{ margin: "0 auto 10px", opacity: 0.5 }}
                />
                <Text fontSize="14px" fontWeight="600" color="var(--text)">
                  {students.length === 0
                    ? "No student records for this lecture yet"
                    : "No students matching your filter"}
                </Text>
                <Text fontSize="12px" color="var(--text-muted)" mt="4px">
                  {students.length === 0
                    ? "Click \"+ Add Student to Lecture\" above to record attendance, quiz results, or homework."
                    : "Try adjusting your search query or attendance filter."}
                </Text>
              </Box>
            ) : (
              filteredRows.map((row, index) => {
                const { student, attendance, quiz, homework } = row;
                const displayCode =
                  student.code != null ? String(student.code) : "—";

                return (
                  <Grid
                    key={student.id}
                    templateColumns={columnTemplate}
                    minH="50px"
                    borderBottom={
                      index < filteredRows.length - 1
                        ? "1px solid var(--grid-line)"
                        : "0"
                    }
                    alignItems="stretch"
                    bg="var(--panel)"
                    transition="background 0.08s ease"
                    _hover={{
                      bg: "var(--bg-subtle)",
                    }}
                  >
                    {/* # Index */}
                    <GridItem
                      px="12px"
                      color="var(--text-muted)"
                      fontSize="11.5px"
                      fontFamily="var(--font-mono)"
                      borderRight="1px solid var(--grid-line)"
                      h="100%"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                    >
                      {index + 1}
                    </GridItem>

                    {/* Student Info */}
                    <GridItem
                      h="100%"
                      borderRight="1px solid var(--grid-line)"
                      px="14px"
                      display="flex"
                      alignItems="center"
                    >
                      <Flex align="center" gap="10px">
                        <Image
                          src={DEFAULT_PROFILE_PICTURE}
                          alt={student.username}
                          w="28px"
                          h="28px"
                          borderRadius="50%"
                          objectFit="cover"
                          border="1px solid var(--border)"
                          flexShrink={0}
                        />
                        <Box overflow="hidden">
                          <Text
                            fontWeight="600"
                            color="var(--text)"
                            fontSize="13px"
                            lineHeight="1.2"
                            truncate
                          >
                            {student.username}
                          </Text>
                          <Text
                            color="var(--text-muted)"
                            fontSize="11px"
                            fontFamily="var(--font-mono)"
                            mt="1px"
                            truncate
                          >
                            #{displayCode}
                            {student.phone_number ? ` · ${student.phone_number}` : ""}
                          </Text>
                        </Box>
                      </Flex>
                    </GridItem>

                    {/* Attendance */}
                    <GridItem
                      h="100%"
                      borderRight="1px solid var(--grid-line)"
                      p="0"
                      display="flex"
                      alignItems="stretch"
                    >
                      {renderAttendanceCell(attendance)}
                    </GridItem>

                    {/* Quiz */}
                    <GridItem
                      h="100%"
                      borderRight="1px solid var(--grid-line)"
                      p="0"
                      display="flex"
                      alignItems="stretch"
                    >
                      {renderQuizCell(quiz)}
                    </GridItem>

                    {/* Homework */}
                    <GridItem
                      h="100%"
                      borderRight="1px solid var(--grid-line)"
                      p="0"
                      display="flex"
                      alignItems="stretch"
                    >
                      {renderHomeworkCell(homework)}
                    </GridItem>

                    {/* Action */}
                    <GridItem
                      h="100%"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      px="8px"
                    >
                      <Flex
                        as="button"
                        onClick={() => onEditRecord(student.id)}
                        w="28px"
                        h="28px"
                        align="center"
                        justify="center"
                        borderRadius="var(--radius-sm)"
                        border="1px solid var(--border-strong)"
                        color="var(--text-secondary)"
                        bg="var(--panel)"
                        cursor="pointer"
                        transition="all 0.12s ease"
                        title="Edit student record"
                        _hover={{
                          bg: "var(--bg-muted)",
                          color: "var(--accent)",
                          borderColor: "var(--accent)",
                        }}
                      >
                        <Edit2 size={13} />
                      </Flex>
                    </GridItem>
                  </Grid>
                );
              })
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
