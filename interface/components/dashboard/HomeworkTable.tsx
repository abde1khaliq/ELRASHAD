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
import {
  DEFAULT_ASSIGNMENTS,
  HomeworkAssignment,
  generateHomeworkGrid,
} from "@/types/dashboard-grid";

interface HomeworkTableProps {
  students: Student[];
  assignments?: HomeworkAssignment[];
  records?: StudentLectureRecord[];
}

export default function HomeworkTable({
  students,
  assignments: assignmentsProp,
  records,
}: HomeworkTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const assignments = assignmentsProp ?? DEFAULT_ASSIGNMENTS;

  const homeworkData = useMemo(() => {
    return generateHomeworkGrid(students, assignments, records);
  }, [students, assignments, records]);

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

  const columnTemplate = `40px 210px 76px repeat(${assignments.length}, minmax(110px, 1fr))`;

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

        {/* Legend (hidden on small phones) */}
        <Flex
          display={{ base: "none", sm: "flex" }}
          align="center"
          gap="8px"
          fontSize="11px"
          color="var(--text-muted)"
        >
          <Flex align="center" gap="3px">
            <Box w="14px" h="14px" borderRadius="3px" bg="var(--ok-soft)" color="var(--ok-text)" fontWeight="700" display="flex" alignItems="center" justifyContent="center" fontSize="10px">G</Box>
            <Text>Graded</Text>
          </Flex>
          <Flex align="center" gap="3px">
            <Box w="14px" h="14px" borderRadius="3px" bg="var(--info-soft)" color="var(--accent-text)" fontWeight="700" display="flex" alignItems="center" justifyContent="center" fontSize="10px">S</Box>
            <Text>Submitted</Text>
          </Flex>
          <Flex align="center" gap="3px">
            <Box w="14px" h="14px" borderRadius="3px" bg="var(--warn-soft)" color="var(--warn-text)" fontWeight="700" display="flex" alignItems="center" justifyContent="center" fontSize="10px">L</Box>
            <Text>Late</Text>
          </Flex>
          <Flex align="center" gap="3px">
            <Box w="14px" h="14px" borderRadius="3px" bg="var(--bad-soft)" color="var(--bad-text)" fontWeight="700" display="flex" alignItems="center" justifyContent="center" fontSize="10px">M</Box>
            <Text>Missing</Text>
          </Flex>
        </Flex>
      </Flex>

      {/* Homework Matrix Table */}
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

              {/* Sticky Done % Column Header at start */}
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

              {/* Assignment Headers */}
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
                    ? "No students recorded for this homework yet."
                    : "No students matching your search."}
                </Text>
              </Box>
            ) : (
              filteredData.map((row, index) => {
                const {
                  student,
                  submissions,
                  completionRate,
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

                    {/* Color-Filled Homework Submission Box Cells */}
                    {assignments.map((assignment) => {
                      const sub = submissions[assignment.id] || {
                        status: "Missing",
                      };

                      let bg = "var(--ok-soft)";
                      let color = "var(--ok-text)";
                      let letter = "G";
                      let title = "Graded";

                      if (sub.status === "Submitted") {
                        bg = "var(--info-soft)";
                        color = "var(--info-text)";
                        letter = "S";
                        title = "Submitted";
                      } else if (sub.status === "Late") {
                        bg = "var(--warn-soft)";
                        color = "var(--warn-text)";
                        letter = "L";
                        title = "Late";
                      } else if (sub.status === "Missing") {
                        bg = "var(--bad-soft)";
                        color = "var(--bad-text)";
                        letter = "M";
                        title = "Missing";
                      }

                      return (
                        <GridItem
                          key={assignment.id}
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
                            title={`${title} - ${assignment.title}`}
                            transition="all 0.1s ease"
                            _hover={{
                              transform: "scale(1.03)",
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
