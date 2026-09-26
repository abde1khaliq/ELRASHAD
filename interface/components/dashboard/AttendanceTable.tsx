"use client";

import { useMemo, useRef, useState } from "react";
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
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Student } from "@/types/student";
import { StudentLectureRecord } from "@/types/student-lecture-record";
import { DEFAULT_PROFILE_PICTURE } from "@/lib/constants";
import {
  DEFAULT_SESSIONS,
  LectureSession,
  generateAttendanceGrid,
} from "@/types/dashboard-grid";

interface AttendanceTableProps {
  students: Student[];
  sessions?: LectureSession[];
  records?: StudentLectureRecord[];
}

export default function AttendanceTable({
  students,
  sessions,
  records,
}: AttendanceTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMonth, setSelectedMonth] = useState<string>("All");
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const allSessions = sessions ?? DEFAULT_SESSIONS;

  // Extract unique months from session dates
  const months = useMemo(() => {
    const set = new Set<string>();
    allSessions.forEach((s) => {
      const parts = s.date.split(" ");
      if (parts[1]) set.add(parts[1]);
    });
    return ["All", ...Array.from(set)];
  }, [allSessions]);

  // Filter sessions based on month selector
  const visibleSessions = useMemo(() => {
    if (selectedMonth === "All") return allSessions;
    return allSessions.filter((s) => s.date.includes(selectedMonth));
  }, [allSessions, selectedMonth]);

  const attendanceData = useMemo(() => {
    return generateAttendanceGrid(students, allSessions, records);
  }, [students, allSessions, records]);

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return attendanceData;
    const query = searchQuery.toLowerCase();
    return attendanceData.filter(
      (row) =>
        row.student.username.toLowerCase().includes(query) ||
        (row.student.code != null &&
          String(row.student.code).toLowerCase().includes(query)) ||
        (row.student.phone_number &&
          row.student.phone_number.toLowerCase().includes(query))
    );
  }, [attendanceData, searchQuery]);

  // Scroll helpers for wide grid navigation
  const handleScroll = (direction: "left" | "right") => {
    if (!scrollContainerRef.current) return;
    const offset = direction === "left" ? -260 : 260;
    scrollContainerRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  const columnTemplate = `40px 210px 76px repeat(${visibleSessions.length}, 64px)`;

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
          {/* Search Bar */}
          <Flex
            align="center"
            w={{ base: "100%", sm: "260px" }}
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

          {/* Month Filter Pills */}
          <Flex
            align="center"
            bg="var(--bg-muted)"
            p="2px"
            borderRadius="var(--radius)"
            gap="2px"
            overflowX="auto"
          >
            {months.map((month) => {
              const active = selectedMonth === month;
              return (
                <Flex
                  key={month}
                  as="button"
                  onClick={() => setSelectedMonth(month)}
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
                  {month === "All" ? `All (${allSessions.length})` : month}
                </Flex>
              );
            })}
          </Flex>
        </Flex>

        {/* Scroll Controls & Legend */}
        <Flex gap="12px" align="center" wrap="wrap">
          {/* Status Legend (hidden on small phones) */}
          <Flex
            display={{ base: "none", sm: "flex" }}
            align="center"
            gap="8px"
            fontSize="11px"
            color="var(--text-muted)"
          >
            <Flex align="center" gap="3px">
              <Box w="14px" h="14px" borderRadius="3px" bg="var(--ok-soft)" color="var(--ok-text)" fontWeight="700" display="flex" alignItems="center" justifyContent="center" fontSize="10px">P</Box>
              <Text>Present</Text>
            </Flex>
            <Flex align="center" gap="3px">
              <Box w="14px" h="14px" borderRadius="3px" bg="var(--warn-soft)" color="var(--warn-text)" fontWeight="700" display="flex" alignItems="center" justifyContent="center" fontSize="10px">L</Box>
              <Text>Late</Text>
            </Flex>
            <Flex align="center" gap="3px">
              <Box w="14px" h="14px" borderRadius="3px" bg="var(--bad-soft)" color="var(--bad-text)" fontWeight="700" display="flex" alignItems="center" justifyContent="center" fontSize="10px">A</Box>
              <Text>Absent</Text>
            </Flex>
          </Flex>

          {/* Left/Right Table Scrollers (hidden on mobile, swipe is natural) */}
          <Flex
            display={{ base: "none", md: "flex" }}
            align="center"
            border="1px solid var(--border-strong)"
            borderRadius="var(--radius)"
            bg="var(--panel)"
            p="2px"
            gap="1px"
          >
            <Flex
              as="button"
              w="26px"
              h="26px"
              align="center"
              justify="center"
              borderRadius="var(--radius-sm)"
              color="var(--text-secondary)"
              cursor="pointer"
              transition="all 0.1s ease"
              onClick={() => handleScroll("left")}
              title="Scroll left"
              _hover={{ bg: "var(--bg-muted)", color: "var(--text)" }}
            >
              <ChevronLeft size={14} />
            </Flex>
            <Flex
              as="button"
              w="26px"
              h="26px"
              align="center"
              justify="center"
              borderRadius="var(--radius-sm)"
              color="var(--text-secondary)"
              cursor="pointer"
              transition="all 0.1s ease"
              onClick={() => handleScroll("right")}
              title="Scroll right"
              _hover={{ bg: "var(--bg-muted)", color: "var(--text)" }}
            >
              <ChevronRight size={14} />
            </Flex>
          </Flex>
        </Flex>
      </Flex>

      {/* Attendance Matrix Table */}
      <Box
        border="1px solid var(--border)"
        borderRadius="var(--radius-md)"
        bg="var(--panel)"
        shadow="var(--shadow-sm)"
        overflow="hidden"
      >
        <Box
          ref={scrollContainerRef}
          overflowX="auto"
          maxW="100%"
          position="relative"
          style={{
            scrollbarWidth: "thin",
            scrollbarColor: "var(--border-strong) transparent",
          }}
        >
          <Box minW="max-content">
            {/* Table Header */}
            <Grid
              templateColumns={columnTemplate}
              bg="var(--bg-subtle)"
              minH="42px"
              borderBottom="1px solid var(--border)"
              alignItems="center"
              color="var(--text-secondary)"
              fontWeight="600"
              fontSize="11px"
              position="sticky"
              top="0"
              zIndex="10"
            >
              {/* Sticky # Index Header */}
              <GridItem
                h="100%"
                display="flex"
                alignItems="center"
                justifyContent="center"
                borderRight="1px solid var(--grid-line)"
                position="sticky"
                left="0px"
                bg="var(--bg-subtle)"
                zIndex="12"
              >
                #
              </GridItem>

              {/* Sticky Student Column Header */}
              <GridItem
                h="100%"
                display="flex"
                alignItems="center"
                px="12px"
                borderRight="1px solid var(--grid-line)"
                position="sticky"
                left="40px"
                bg="var(--bg-subtle)"
                zIndex="12"
              >
                Student
              </GridItem>

              {/* Sticky Average Column Header at start */}
              <GridItem
                h="100%"
                display="flex"
                alignItems="center"
                justifyContent="center"
                px="6px"
                borderRight="1px solid var(--border-strong)"
                position="sticky"
                left="250px"
                bg="var(--bg-subtle)"
                zIndex="12"
                boxShadow="2px 0 4px -1px rgba(0, 0, 0, 0.06)"
              >
                Avg %
              </GridItem>

              {/* Lecture Session Column Headers */}
              {visibleSessions.map((session) => (
                <GridItem
                  key={session.id}
                  h="100%"
                  display="flex"
                  flexDirection="column"
                  justifyContent="center"
                  alignItems="center"
                  px="2px"
                  borderRight="1px solid var(--grid-line)"
                  textAlign="center"
                >
                  <Text fontWeight="700" fontSize="10.5px" color="var(--text)">
                    L{session.number}
                  </Text>
                  <Text
                    fontSize="9.5px"
                    color="var(--text-muted)"
                    fontFamily="var(--font-mono)"
                  >
                    {session.date.split(" ")[0]}
                  </Text>
                </GridItem>
              ))}
            </Grid>

            {/* Table Body */}
            {filteredData.length === 0 ? (
              <Box py="48px" textAlign="center" color="var(--text-muted)">
                <Users
                  size={28}
                  style={{ margin: "0 auto 10px", opacity: 0.5 }}
                />
                <Text fontSize="14px" fontWeight="500">
                  {students.length === 0
                    ? "No students recorded for this lecture yet."
                    : "No students matching your search."}
                </Text>
              </Box>
            ) : (
              filteredData.map((row, index) => {
                const { student, records, attendanceRate } = row;
                const displayCode =
                  student.code != null ? String(student.code) : "—";

                return (
                  <Grid
                    key={student.id}
                    templateColumns={columnTemplate}
                    minH="48px"
                    borderBottom={
                      index < filteredData.length - 1
                        ? "1px solid var(--grid-line)"
                        : "0"
                    }
                    alignItems="center"
                    bg="var(--panel)"
                    transition="background 0.08s ease"
                    _hover={{
                      bg: "var(--bg-subtle)",
                      "& .sticky-col": {
                        bg: "var(--bg-subtle)",
                      },
                    }}
                  >
                    {/* Sticky # Index Cell */}
                    <GridItem
                      className="sticky-col"
                      color="var(--text-muted)"
                      fontSize="11.5px"
                      fontFamily="var(--font-mono)"
                      borderRight="1px solid var(--grid-line)"
                      h="100%"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      position="sticky"
                      left="0px"
                      bg="var(--panel)"
                      zIndex="2"
                    >
                      {index + 1}
                    </GridItem>

                    {/* Sticky Student Info Cell */}
                    <GridItem
                      className="sticky-col"
                      h="100%"
                      borderRight="1px solid var(--grid-line)"
                      px="10px"
                      display="flex"
                      alignItems="center"
                      position="sticky"
                      left="40px"
                      bg="var(--panel)"
                      zIndex="2"
                    >
                      <Flex align="center" gap="8px" overflow="hidden">
                        <Image
                          src={DEFAULT_PROFILE_PICTURE}
                          alt={student.username}
                          w="24px"
                          h="24px"
                          borderRadius="50%"
                          objectFit="cover"
                          border="1px solid var(--border)"
                          flexShrink={0}
                        />
                        <Box overflow="hidden">
                          <Text
                            fontWeight="600"
                            color="var(--text)"
                            fontSize="12.5px"
                            lineHeight="1.2"
                            truncate
                          >
                            {student.username}
                          </Text>
                          <Text
                            color="var(--text-muted)"
                            fontSize="10.5px"
                            fontFamily="var(--font-mono)"
                            mt="1px"
                            truncate
                          >
                            #{displayCode}
                          </Text>
                        </Box>
                      </Flex>
                    </GridItem>

                    {/* Sticky Average Column at start */}
                    <GridItem
                      className="sticky-col"
                      h="100%"
                      borderRight="1px solid var(--border-strong)"
                      px="6px"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      position="sticky"
                      left="250px"
                      bg="var(--panel)"
                      zIndex="2"
                      boxShadow="2px 0 4px -1px rgba(0, 0, 0, 0.06)"
                    >
                      <Flex
                        align="center"
                        justify="center"
                        w="46px"
                        py="2px"
                        borderRadius="var(--radius-sm)"
                        fontSize="11px"
                        fontWeight="700"
                        fontFamily="var(--font-mono)"
                        bg={
                          attendanceRate >= 85
                            ? "var(--ok-soft)"
                            : attendanceRate >= 70
                              ? "var(--warn-soft)"
                              : "var(--bad-soft)"
                        }
                        color={
                          attendanceRate >= 85
                            ? "var(--ok-text)"
                            : attendanceRate >= 70
                              ? "var(--warn-text)"
                              : "var(--bad-text)"
                        }
                      >
                        {attendanceRate}%
                      </Flex>
                    </GridItem>

                    {/* Color-Filled Session Attendance Box Cells */}
                    {visibleSessions.map((session) => {
                      const record = records[session.id] || {
                        status: "Present",
                      };

                      let bg = "var(--ok-soft)";
                      let color = "var(--ok-text)";
                      let letter = "P";
                      let title = "Present";

                      if (record.status === "Late") {
                        bg = "var(--warn-soft)";
                        color = "var(--warn-text)";
                        letter = "L";
                        title = "Late";
                      } else if (record.status === "Absent") {
                        bg = "var(--bad-soft)";
                        color = "var(--bad-text)";
                        letter = "A";
                        title = "Absent";
                      } else if (record.status === "Excused") {
                        bg = "var(--info-soft)";
                        color = "var(--info-text)";
                        letter = "E";
                        title = "Excused";
                      }

                      return (
                        <GridItem
                          key={session.id}
                          h="100%"
                          borderRight="1px solid var(--grid-line)"
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                        >
                          <Flex
                            w="100%"
                            h="100%"
                            bg={bg}
                            color={color}
                            align="center"
                            justify="center"
                            fontWeight="700"
                            fontSize="11.5px"
                            fontFamily="var(--font-mono)"
                            title={`${title} - Lec ${session.number} (${session.date})`}
                            transition="all 0.1s ease"
                            _hover={{
                              transform: "scale(1.05)",
                              shadow: "var(--shadow-sm)",
                            }}
                          >
                            {letter}
                          </Flex>
                        </GridItem>
                      );
                    })}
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
