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
import { Search, Users } from "lucide-react";
import { Student } from "@/types/student";
import { StudentLectureRecord } from "@/types/student-lecture-record";
import { DEFAULT_PROFILE_PICTURE } from "@/lib/constants";
import { DEFAULT_QUIZZES, Quiz, generateQuizGrid } from "@/types/dashboard-grid";

interface QuizTableProps {
  students: Student[];
  quizzes?: Quiz[];
  records?: StudentLectureRecord[];
}

export default function QuizTable({
  students,
  quizzes: quizzesProp,
  records,
}: QuizTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const quizzes = quizzesProp ?? DEFAULT_QUIZZES;

  const quizData = useMemo(() => {
    return generateQuizGrid(students, quizzes, records);
  }, [students, quizzes, records]);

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

  const columnTemplate = `40px 210px 76px repeat(${quizzes.length}, minmax(100px, 1fr))`;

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
        <Flex align="center" gap="8px" flex="1" maxW={{ base: "100%", sm: "300px" }}>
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
        </Flex>

        {/* Score Legend (hidden on small phones) */}
        <Flex
          display={{ base: "none", sm: "flex" }}
          align="center"
          gap="10px"
          fontSize="11px"
          color="var(--text-muted)"
        >
          <Flex align="center" gap="4px">
            <Box w="12px" h="12px" borderRadius="2px" bg="var(--ok-soft)" />
            <Text>≥ 85%</Text>
          </Flex>
          <Flex align="center" gap="4px">
            <Box w="12px" h="12px" borderRadius="2px" bg="var(--warn-soft)" />
            <Text>70-84%</Text>
          </Flex>
          <Flex align="center" gap="4px">
            <Box w="12px" h="12px" borderRadius="2px" bg="var(--bad-soft)" />
            <Text>&lt; 70%</Text>
          </Flex>
        </Flex>
      </Flex>

      {/* Quiz Marks Matrix Table */}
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
              minH="42px"
              borderBottom="1px solid var(--border)"
              alignItems="center"
              color="var(--text-secondary)"
              fontWeight="600"
              fontSize="11px"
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

              {/* Quiz Headers */}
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
                  <Text
                    fontSize="10px"
                    color="var(--text-muted)"
                    fontFamily="var(--font-mono)"
                  >
                    /{quiz.maxScore} pts · {quiz.date}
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
                    ? "No students recorded for this quiz yet."
                    : "No students matching your search."}
                </Text>
              </Box>
            ) : (
              filteredData.map((row, index) => {
                const {
                  student,
                  scores,
                  averagePercentage,
                } = row;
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

                    {/* Color-Filled Quiz Score Box Cells */}
                    {quizzes.map((quiz) => {
                      const scoreObj = scores[quiz.id];
                      const score = scoreObj?.score;
                      const hasScore = score != null;
                      const scorePct = hasScore
                        ? Math.round((score / quiz.maxScore) * 100)
                        : 0;

                      let bg = "var(--bg-muted)";
                      let color = "var(--text-muted)";
                      let displayContent = "M";

                      if (hasScore) {
                        displayContent = `${score}`;
                        if (scorePct >= 85) {
                          bg = "var(--ok-soft)";
                          color = "var(--ok-text)";
                        } else if (scorePct >= 70) {
                          bg = "var(--warn-soft)";
                          color = "var(--warn-text)";
                        } else {
                          bg = "var(--bad-soft)";
                          color = "var(--bad-text)";
                        }
                      }

                      return (
                        <GridItem
                          key={quiz.id}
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
                            fontSize="12px"
                            fontFamily="var(--font-mono)"
                            title={hasScore ? `${score}/${quiz.maxScore} (${scorePct}%) - ${quiz.title}` : `Missed - ${quiz.title}`}
                            transition="all 0.1s ease"
                            _hover={{
                              transform: "scale(1.03)",
                              shadow: "var(--shadow-sm)",
                            }}
                          >
                            {displayContent}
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
