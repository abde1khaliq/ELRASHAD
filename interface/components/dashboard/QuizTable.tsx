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
  Plus,
  Search,
  Users,
  FileSpreadsheet,
} from "lucide-react";
import { Student } from "@/types/student";
import { DEFAULT_PROFILE_PICTURE } from "@/lib/constants";
import { DEFAULT_QUIZZES, generateQuizGrid } from "@/types/dashboard-grid";
import MetricCard from "./MetricCard";

interface QuizTableProps {
  students: Student[];
}

export default function QuizTable({ students }: QuizTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const quizzes = DEFAULT_QUIZZES;

  const quizData = useMemo(() => {
    return generateQuizGrid(students, quizzes);
  }, [students, quizzes]);

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return quizData;
    const query = searchQuery.toLowerCase();
    return quizData.filter(
      (row) =>
        row.student.username.toLowerCase().includes(query) ||
        (row.student.code != null &&
          String(row.student.code).toLowerCase().includes(query)) ||
        (row.student.phone_number &&
          row.student.phone_number.toLowerCase().includes(query))
    );
  }, [quizData, searchQuery]);

  // Overall KPI Metrics
  const groupAverage = useMemo(() => {
    if (quizData.length === 0) return 0;
    const sum = quizData.reduce((acc, curr) => acc + curr.averagePercentage, 0);
    return Math.round(sum / quizData.length);
  }, [quizData]);

  const topStudentScore = useMemo(() => {
    if (quizData.length === 0) return 0;
    return Math.max(...quizData.map((r) => r.averagePercentage));
  }, [quizData]);

  const passCount = useMemo(() => {
    return quizData.filter((r) => r.averagePercentage >= 60).length;
  }, [quizData]);

  const passRate =
    quizData.length > 0 ? Math.round((passCount / quizData.length) * 100) : 0;

  return (
    <Box>
      {/* KPI Metric Cards */}
      <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="14px" mb="20px">
        <MetricCard
          label="Group Average Score"
          value={students.length > 0 ? `${groupAverage}%` : "—"}
          note={groupAverage >= 80 ? "Above benchmark (75%)" : "On track"}
          positive={groupAverage >= 75}
          negative={groupAverage < 65 && students.length > 0}
        />
        <MetricCard
          label="Pass Rate"
          value={students.length > 0 ? `${passRate}%` : "—"}
          note={`${passCount} of ${students.length} students ≥ 60%`}
          positive={passRate >= 80}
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

      {/* Quiz Marks Matrix Table */}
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
              templateColumns={`40px minmax(220px, 1.8fr) repeat(${quizzes.length}, minmax(120px, 1fr)) 100px 90px 70px`}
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

              {quizzes.map((quiz) => (
                <GridItem
                  key={quiz.id}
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
                    {quiz.title}
                  </Text>
                  <Flex align="center" gap="4px" mt="1px">
                    <Text
                      fontSize="10px"
                      color="var(--accent-text)"
                      fontFamily="var(--font-mono)"
                      fontWeight="600"
                    >
                      /{quiz.maxScore} pts
                    </Text>
                    <Text fontSize="9.5px" color="var(--text-faint)">
                      •
                    </Text>
                    <Text fontSize="9.5px" color="var(--text-muted)">
                      {quiz.date}
                    </Text>
                  </Flex>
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
                Total
              </GridItem>

              <GridItem
                h="100%"
                display="flex"
                alignItems="center"
                justifyContent="center"
                px="8px"
                borderRight="1px solid var(--grid-line)"
              >
                Average
              </GridItem>

              <GridItem
                h="100%"
                display="flex"
                alignItems="center"
                justifyContent="center"
                px="8px"
              >
                Grade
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
                  scores,
                  totalScore,
                  maxTotalScore,
                  averagePercentage,
                  letterGrade,
                } = row;
                const displayCode =
                  student.code != null ? String(student.code) : "—";

                return (
                  <Grid
                    key={student.id}
                    templateColumns={`40px minmax(220px, 1.8fr) repeat(${quizzes.length}, minmax(120px, 1fr)) 100px 90px 70px`}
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

                    {/* Quiz Marks Cells */}
                    {quizzes.map((quiz) => {
                      const scoreObj = scores[quiz.id];
                      const score = scoreObj?.score;
                      const hasScore = score != null;
                      const scorePct = hasScore
                        ? Math.round((score / quiz.maxScore) * 100)
                        : 0;

                      return (
                        <GridItem
                          key={quiz.id}
                          h="100%"
                          borderRight="1px solid var(--grid-line)"
                          px="8px"
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                        >
                          {hasScore ? (
                            <Flex align="baseline" gap="3px">
                              <Text
                                fontWeight="700"
                                fontSize="12.5px"
                                fontFamily="var(--font-mono)"
                                color={
                                  scorePct >= 85
                                    ? "var(--ok-text)"
                                    : scorePct >= 70
                                      ? "var(--text)"
                                      : "var(--bad-text)"
                                }
                              >
                                {score}
                              </Text>
                              <Text
                                fontSize="10.5px"
                                color="var(--text-faint)"
                                fontFamily="var(--font-mono)"
                              >
                                /{quiz.maxScore}
                              </Text>
                            </Flex>
                          ) : (
                            <Flex
                              px="6px"
                              py="1px"
                              borderRadius="var(--radius-sm)"
                              bg="var(--bg-muted)"
                              color="var(--text-muted)"
                              fontSize="10.5px"
                              fontWeight="600"
                            >
                              Missed
                            </Flex>
                          )}
                        </GridItem>
                      );
                    })}

                    {/* Total Score */}
                    <GridItem
                      h="100%"
                      borderRight="1px solid var(--grid-line)"
                      px="8px"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      fontFamily="var(--font-mono)"
                      fontSize="12px"
                      fontWeight="600"
                      color="var(--text)"
                    >
                      {totalScore}/{maxTotalScore}
                    </GridItem>

                    {/* Average % */}
                    <GridItem
                      h="100%"
                      borderRight="1px solid var(--grid-line)"
                      px="8px"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                    >
                      <Flex
                        align="center"
                        justify="center"
                        px="8px"
                        py="2px"
                        borderRadius="var(--radius-sm)"
                        fontSize="11.5px"
                        fontWeight="700"
                        fontFamily="var(--font-mono)"
                        bg={
                          averagePercentage >= 85
                            ? "var(--ok-soft)"
                            : averagePercentage >= 70
                              ? "var(--warn-soft)"
                              : "var(--bad-soft)"
                        }
                        color={
                          averagePercentage >= 85
                            ? "var(--ok-text)"
                            : averagePercentage >= 70
                              ? "var(--warn-text)"
                              : "var(--bad-text)"
                        }
                      >
                        {averagePercentage}%
                      </Flex>
                    </GridItem>

                    {/* Grade Letter */}
                    <GridItem
                      h="100%"
                      px="8px"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      fontWeight="700"
                      fontSize="12.5px"
                      fontFamily="var(--font-mono)"
                      color={
                        letterGrade.startsWith("A")
                          ? "var(--ok-text)"
                          : letterGrade.startsWith("B")
                            ? "var(--accent)"
                            : "var(--warn-text)"
                      }
                    >
                      {letterGrade}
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
