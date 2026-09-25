"use client";

import { useMemo, useState } from "react";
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
} from "lucide-react";
import { Student } from "@/types/student";
import { DEFAULT_PROFILE_PICTURE } from "@/lib/constants";
import {
  DEFAULT_ASSIGNMENTS,
  generateHomeworkGrid,
} from "@/types/dashboard-grid";
import MetricCard from "./MetricCard";

interface HomeworkTableProps {
  students: Student[];
}

export default function HomeworkTable({ students }: HomeworkTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const assignments = DEFAULT_ASSIGNMENTS;

  const homeworkData = useMemo(() => {
    return generateHomeworkGrid(students, assignments);
  }, [students, assignments]);

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return homeworkData;
    const query = searchQuery.toLowerCase();
    return homeworkData.filter(
      (row) =>
        row.student.username.toLowerCase().includes(query) ||
        (row.student.code != null &&
          String(row.student.code).toLowerCase().includes(query)) ||
        (row.student.phone_number &&
          row.student.phone_number.toLowerCase().includes(query))
    );
  }, [homeworkData, searchQuery]);

  // Overall KPI Metrics
  const avgCompletionRate = useMemo(() => {
    if (homeworkData.length === 0) return 0;
    const sum = homeworkData.reduce(
      (acc, curr) => acc + curr.completionRate,
      0
    );
    return Math.round(sum / homeworkData.length);
  }, [homeworkData]);

  const fullyCompletedCount = useMemo(() => {
    return homeworkData.filter((r) => r.completionRate === 100).length;
  }, [homeworkData]);

  return (
    <Box>
      {/* KPI Metric Cards */}
      <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="14px" mb="20px">
        <MetricCard
          label="Homework Completion"
          value={students.length > 0 ? `${avgCompletionRate}%` : "—"}
          note={
            avgCompletionRate >= 85
              ? "High engagement"
              : "Assignments pending"
          }
          positive={avgCompletionRate >= 80}
          negative={avgCompletionRate < 70 && students.length > 0}
        />
        <MetricCard
          label="Total Assignments"
          value={`${assignments.length}`}
          note="Active this term"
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
        <Flex align="center" gap="8px" flex="1" maxW="360px">
          <Flex
            align="center"
            w="100%"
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
      </Flex>

      {/* Homework Matrix Table */}
      <Box
        border="1px solid var(--border)"
        borderRadius="var(--radius-md)"
        overflow="hidden"
        bg="var(--panel)"
        shadow="var(--shadow-sm)"
      >
        <Box overflowX="auto">
          <Box minW="960px">
            {/* Table Header */}
            <Grid
              templateColumns={`40px minmax(220px, 1.8fr) repeat(${assignments.length}, minmax(130px, 1fr)) 110px 100px`}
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
                px="12px"
                borderRight="1px solid var(--grid-line)"
              >
                #
              </GridItem>
              <GridItem
                h="100%"
                display="flex"
                alignItems="center"
                px="12px"
                borderRight="1px solid var(--grid-line)"
              >
                Student
              </GridItem>

              {assignments.map((assignment) => (
                <GridItem
                  key={assignment.id}
                  h="100%"
                  display="flex"
                  flexDirection="column"
                  justifyContent="center"
                  alignItems="center"
                  px="8px"
                  borderRight="1px solid var(--grid-line)"
                  textAlign="center"
                >
                  <Text fontWeight="700" fontSize="11px" color="var(--text)" truncate maxW="100%">
                    {assignment.title}
                  </Text>
                  <Text
                    fontSize="10px"
                    color="var(--text-muted)"
                    fontFamily="var(--font-mono)"
                  >
                    Due {assignment.dueDate}
                  </Text>
                </GridItem>
              ))}

              <GridItem
                h="100%"
                display="flex"
                alignItems="center"
                justifyContent="center"
                px="8px"
                borderRight="1px solid var(--grid-line)"
              >
                Completed
              </GridItem>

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
                const {
                  student,
                  submissions,
                  completedCount,
                  totalAssignments,
                  completionRate,
                } = row;
                const displayCode =
                  student.code != null ? String(student.code) : "—";

                return (
                  <Grid
                    key={student.id}
                    templateColumns={`40px minmax(220px, 1.8fr) repeat(${assignments.length}, minmax(130px, 1fr)) 110px 100px`}
                    minH="54px"
                    borderBottom={
                      index < filteredData.length - 1
                        ? "1px solid var(--grid-line)"
                        : "0"
                    }
                    alignItems="center"
                    transition="background 0.08s ease"
                    _hover={{
                      bg: "var(--bg-subtle)",
                    }}
                  >
                    {/* Index */}
                    <GridItem
                      px="12px"
                      color="var(--text-muted)"
                      fontSize="12px"
                      fontFamily="var(--font-mono)"
                      borderRight="1px solid var(--grid-line)"
                      h="100%"
                      display="flex"
                      alignItems="center"
                    >
                      {index + 1}
                    </GridItem>

                    {/* Student Info */}
                    <GridItem
                      h="100%"
                      borderRight="1px solid var(--grid-line)"
                      px="12px"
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
                          shadow="0 1px 2px rgba(0,0,0,0.06)"
                          flexShrink={0}
                        />
                        <Box>
                          <Text
                            fontWeight="600"
                            color="var(--text)"
                            fontSize="13px"
                            lineHeight="1.2"
                          >
                            {student.username}
                          </Text>
                          <Flex align="center" gap="6px" mt="2px">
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
                                  fontSize="11px"
                                  fontFamily="var(--font-mono)"
                                >
                                  {student.phone_number}
                                </Text>
                              </>
                            )}
                          </Flex>
                        </Box>
                      </Flex>
                    </GridItem>

                    {/* Assignment Submission Cells */}
                    {assignments.map((assignment) => {
                      const sub = submissions[assignment.id] || {
                        status: "Missing",
                      };

                      return (
                        <GridItem
                          key={assignment.id}
                          h="100%"
                          borderRight="1px solid var(--grid-line)"
                          px="8px"
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                        >
                          {sub.status === "Graded" && (
                            <Flex
                              align="center"
                              gap="4px"
                              px="7px"
                              py="2px"
                              borderRadius="999px"
                              bg="var(--ok-soft)"
                              color="var(--ok-text)"
                              fontSize="11px"
                              fontWeight="600"
                            >
                              <CheckCircle2 size={11} strokeWidth={2.4} />
                              <Text>
                                {sub.points != null
                                  ? `${sub.points}/${assignment.maxPoints}`
                                  : "Graded"}
                              </Text>
                            </Flex>
                          )}
                          {sub.status === "Submitted" && (
                            <Flex
                              align="center"
                              gap="4px"
                              px="7px"
                              py="2px"
                              borderRadius="999px"
                              bg="var(--info-soft)"
                              color="var(--accent-text)"
                              fontSize="11px"
                              fontWeight="600"
                            >
                              <Text>Submitted</Text>
                            </Flex>
                          )}
                          {sub.status === "Late" && (
                            <Flex
                              align="center"
                              gap="4px"
                              px="7px"
                              py="2px"
                              borderRadius="999px"
                              bg="var(--warn-soft)"
                              color="var(--warn-text)"
                              fontSize="11px"
                              fontWeight="600"
                            >
                              <Clock size={11} strokeWidth={2.4} />
                              <Text>Late</Text>
                            </Flex>
                          )}
                          {sub.status === "Missing" && (
                            <Flex
                              align="center"
                              gap="4px"
                              px="7px"
                              py="2px"
                              borderRadius="999px"
                              bg="var(--bad-soft)"
                              color="var(--bad-text)"
                              fontSize="11px"
                              fontWeight="600"
                            >
                              <XCircle size={11} strokeWidth={2.4} />
                              <Text>Missing</Text>
                            </Flex>
                          )}
                        </GridItem>
                      );
                    })}

                    {/* Completed / Total */}
                    <GridItem
                      h="100%"
                      borderRight="1px solid var(--grid-line)"
                      px="12px"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      fontFamily="var(--font-mono)"
                      fontSize="12px"
                      color="var(--text-secondary)"
                      fontWeight="500"
                    >
                      {completedCount} / {totalAssignments}
                    </GridItem>

                    {/* Completion Rate % */}
                    <GridItem
                      h="100%"
                      px="12px"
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
                          completionRate >= 85
                            ? "var(--ok-soft)"
                            : completionRate >= 70
                              ? "var(--warn-soft)"
                              : "var(--bad-soft)"
                        }
                        color={
                          completionRate >= 85
                            ? "var(--ok-text)"
                            : completionRate >= 70
                              ? "var(--warn-text)"
                              : "var(--bad-text)"
                        }
                      >
                        {completionRate}%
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
