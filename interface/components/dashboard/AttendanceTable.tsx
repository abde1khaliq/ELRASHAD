"use client";

import { useMemo, useRef, useState } from "react";
import {
  Box,
  Flex,
  Grid,
  GridItem,
  Image,
  Input,
  SimpleGrid,
  Text,
} from "@chakra-ui/react";
import {
  CheckCircle2,
  Clock,
  Search,
  Users,
  XCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Student } from "@/types/student";
import { DEFAULT_PROFILE_PICTURE } from "@/lib/constants";
import {
  DEFAULT_SESSIONS,
  generateAttendanceGrid,
} from "@/types/dashboard-grid";
import MetricCard from "./MetricCard";

interface AttendanceTableProps {
  students: Student[];
}

export default function AttendanceTable({ students }: AttendanceTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMonth, setSelectedMonth] = useState<string>("All");
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const allSessions = DEFAULT_SESSIONS;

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
    return generateAttendanceGrid(students, allSessions);
  }, [students, allSessions]);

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

  // High-level KPI metrics
  const overallRate = useMemo(() => {
    if (attendanceData.length === 0) return 0;
    const sum = attendanceData.reduce(
      (acc, curr) => acc + curr.attendanceRate,
      0
    );
    return Math.round(sum / attendanceData.length);
  }, [attendanceData]);

  const perfectCount = useMemo(() => {
    return attendanceData.filter((r) => r.attendanceRate === 100).length;
  }, [attendanceData]);

  // Scroll helpers for wide grid navigation
  const handleScroll = (direction: "left" | "right") => {
    if (!scrollContainerRef.current) return;
    const offset = direction === "left" ? -300 : 300;
    scrollContainerRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  const columnTemplate = `40px 230px repeat(${visibleSessions.length}, 96px) 100px 90px`;

  return (
    <Box>
      {/* KPI Metric Cards */}
      <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="14px" mb="20px">
        <MetricCard
          label="Overall Attendance"
          value={students.length > 0 ? `${overallRate}%` : "—"}
          note={overallRate >= 85 ? "+3.2% vs last month" : "Needs attention"}
          positive={overallRate >= 85}
          negative={overallRate < 75 && students.length > 0}
        />
        <MetricCard
          label="Total Lectures"
          value={`${allSessions.length}`}
          note="Full semester curriculum"
        />
      </SimpleGrid>

      {/* Action and Search Controls Bar */}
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
            w={{ base: "100%", sm: "280px" }}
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
              placeholder="Search student by name or code..."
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
        </Flex>

        {/* Scroll Controls & Actions */}
        <Flex gap="8px" align="center">
          {/* Left/Right Table Scrollers */}
          <Flex
            align="center"
            border="1px solid var(--border-strong)"
            borderRadius="var(--radius)"
            bg="var(--panel)"
            p="2px"
            gap="1px"
          >
            <Flex
              as="button"
              w="28px"
              h="28px"
              align="center"
              justify="center"
              borderRadius="var(--radius-sm)"
              color="var(--text-secondary)"
              cursor="pointer"
              transition="all 0.1s ease"
              onClick={() => handleScroll("left")}
              title="Scroll table left"
              _hover={{ bg: "var(--bg-muted)", color: "var(--text)" }}
            >
              <ChevronLeft size={15} />
            </Flex>
            <Flex
              as="button"
              w="28px"
              h="28px"
              align="center"
              justify="center"
              borderRadius="var(--radius-sm)"
              color="var(--text-secondary)"
              cursor="pointer"
              transition="all 0.1s ease"
              onClick={() => handleScroll("right")}
              title="Scroll table right"
              _hover={{ bg: "var(--bg-muted)", color: "var(--text)" }}
            >
              <ChevronRight size={15} />
            </Flex>
          </Flex>
        </Flex>
      </Flex>

      {/* Expanded Attendance Matrix Table Container */}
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
              minH="44px"
              borderBottom="1px solid var(--border)"
              alignItems="center"
              color="var(--text-secondary)"
              fontWeight="600"
              fontSize="11.5px"
              position="sticky"
              top="0"
              zIndex="10"
            >
              {/* Sticky # Index Header */}
              <GridItem
                h="100%"
                display="flex"
                alignItems="center"
                px="12px"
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
                boxShadow="2px 0 4px -1px rgba(0, 0, 0, 0.05)"
              >
                Student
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
                  px="6px"
                  borderRight="1px solid var(--grid-line)"
                  textAlign="center"
                  _hover={{ bg: "var(--bg-muted)" }}
                >
                  <Text fontWeight="700" fontSize="11px" color="var(--text)">
                    Lec {String(session.number).padStart(2, "0")}
                  </Text>
                  <Text
                    fontSize="10px"
                    color="var(--text-muted)"
                    fontFamily="var(--font-mono)"
                  >
                    {session.date}
                  </Text>
                </GridItem>
              ))}

              {/* Summary Header: Attended */}
              <GridItem
                h="100%"
                display="flex"
                alignItems="center"
                justifyContent="center"
                px="8px"
                borderRight="1px solid var(--grid-line)"
              >
                Attended
              </GridItem>

              {/* Summary Header: Rate */}
              <GridItem
                h="100%"
                display="flex"
                alignItems="center"
                justifyContent="center"
                px="8px"
              >
                Rate
              </GridItem>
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
                    ? "No students enrolled in this group yet."
                    : "No students matching your search."}
                </Text>
              </Box>
            ) : (
              filteredData.map((row, index) => {
                const { student, records, totalAttended, attendanceRate } = row;
                const displayCode =
                  student.code != null ? String(student.code) : "—";

                return (
                  <Grid
                    key={student.id}
                    templateColumns={columnTemplate}
                    minH="54px"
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
                      px="12px"
                      color="var(--text-muted)"
                      fontSize="12px"
                      fontFamily="var(--font-mono)"
                      borderRight="1px solid var(--grid-line)"
                      h="100%"
                      display="flex"
                      alignItems="center"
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
                      px="12px"
                      display="flex"
                      alignItems="center"
                      position="sticky"
                      left="40px"
                      bg="var(--panel)"
                      zIndex="2"
                      boxShadow="2px 0 4px -1px rgba(0, 0, 0, 0.05)"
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
                          shadow="0 1px 2px rgba(0,0,0,0.06)"
                          flexShrink={0}
                        />
                        <Box overflow="hidden" maxW="150px">
                          <Text
                            fontWeight="600"
                            color="var(--text)"
                            fontSize="13px"
                            lineHeight="1.2"
                            truncate
                          >
                            {student.username}
                          </Text>
                          <Flex align="center" gap="5px" mt="2px">
                            <Text
                              color="var(--text-muted)"
                              fontSize="11px"
                              fontFamily="var(--font-mono)"
                            >
                              #{displayCode}
                            </Text>
                            {student.phone_number && (
                              <>
                                <Text color="var(--text-faint)" fontSize="10px">
                                  •
                                </Text>
                                <Text
                                  color="var(--text-muted)"
                                  fontSize="10.5px"
                                  fontFamily="var(--font-mono)"
                                  truncate
                                >
                                  {student.phone_number}
                                </Text>
                              </>
                            )}
                          </Flex>
                        </Box>
                      </Flex>
                    </GridItem>

                    {/* Session Attendance Cells */}
                    {visibleSessions.map((session) => {
                      const record = records[session.id] || {
                        status: "Present",
                      };
                      return (
                        <GridItem
                          key={session.id}
                          h="100%"
                          borderRight="1px solid var(--grid-line)"
                          px="4px"
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                        >
                          {record.status === "Present" && (
                            <Flex
                              align="center"
                              gap="3px"
                              px="6px"
                              py="2px"
                              borderRadius="999px"
                              bg="var(--ok-soft)"
                              color="var(--ok-text)"
                              fontSize="10.5px"
                              fontWeight="600"
                            >
                              <CheckCircle2 size={11} strokeWidth={2.4} />
                              <Text>Present</Text>
                            </Flex>
                          )}
                          {record.status === "Late" && (
                            <Flex
                              align="center"
                              gap="3px"
                              px="6px"
                              py="2px"
                              borderRadius="999px"
                              bg="var(--warn-soft)"
                              color="var(--warn-text)"
                              fontSize="10.5px"
                              fontWeight="600"
                            >
                              <Clock size={11} strokeWidth={2.4} />
                              <Text>Late</Text>
                            </Flex>
                          )}
                          {record.status === "Absent" && (
                            <Flex
                              align="center"
                              gap="3px"
                              px="6px"
                              py="2px"
                              borderRadius="999px"
                              bg="var(--bad-soft)"
                              color="var(--bad-text)"
                              fontSize="10.5px"
                              fontWeight="600"
                            >
                              <XCircle size={11} strokeWidth={2.4} />
                              <Text>Absent</Text>
                            </Flex>
                          )}
                          {record.status === "Excused" && (
                            <Flex
                              align="center"
                              px="6px"
                              py="2px"
                              borderRadius="999px"
                              bg="var(--info-soft)"
                              color="var(--text-secondary)"
                              fontSize="10.5px"
                              fontWeight="600"
                            >
                              <Text>Excused</Text>
                            </Flex>
                          )}
                        </GridItem>
                      );
                    })}

                    {/* Attended / Total Column */}
                    <GridItem
                      h="100%"
                      borderRight="1px solid var(--grid-line)"
                      px="8px"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      fontFamily="var(--font-mono)"
                      fontSize="12px"
                      color="var(--text-secondary)"
                      fontWeight="600"
                    >
                      {totalAttended} / {allSessions.length}
                    </GridItem>

                    {/* Attendance Rate % */}
                    <GridItem
                      h="100%"
                      px="8px"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                    >
                      <Flex
                        align="center"
                        justify="center"
                        w="54px"
                        py="3px"
                        borderRadius="var(--radius-sm)"
                        fontSize="11.5px"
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
