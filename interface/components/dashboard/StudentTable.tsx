"use client";

import { Box, Flex, Grid, GridItem, Text } from "@chakra-ui/react";
import { Ellipsis } from "lucide-react";
import { Student } from "@/types/student";

interface StudentTableProps {
  students: Student[];
}

export default function StudentTable({ students }: StudentTableProps) {
  return (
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
            templateColumns="40px minmax(260px, 2fr) 100px 48px"
            bg="var(--bg-subtle)"
            minH="36px"
            borderBottom="1px solid var(--border)"
            alignItems="center"
            color="var(--text-secondary)"
            fontWeight="600"
            fontSize="11.5px"
          >
            {[
              "#",
              "Student",
              "CODE",
              // "Today",
              // "Attendance",
              // "Homework",
              // "Quizzes",
              "",
            ].map((h, i) => (
              <GridItem
                key={`${h}-${i}`}
                h="100%"
                display="flex"
                alignItems="center"
                px="12px"
                borderRight={i < 7 ? "1px solid var(--grid-line)" : "0"}
              >
                {h}
              </GridItem>
            ))}
          </Grid>

          {/* Table Rows */}
          {students.length === 0 ? (
            <Box py="40px" textAlign="center" color="var(--text-muted)">
              <Text fontSize="14px">No students match the selected filter.</Text>
            </Box>
          ) : (
            students.map((student, index) => (
              <Grid
                key={student.code}
                templateColumns="40px minmax(260px, 2fr) 100px 48px"
                minH="50px"
                borderBottom={
                  index < students.length - 1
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
                >
                  {index + 1}
                </GridItem>

                {/* Student Info */}
                <GridItem
                  h="100%"
                  borderLeft="1px solid var(--grid-line)"
                  borderRight="1px solid var(--grid-line)"
                  px="12px"
                  display="flex"
                  alignItems="center"
                >
                  <Flex align="center" gap="10px">
                    <Flex
                      w="26px"
                      h="26px"
                      borderRadius="50%"
                      bg={student.color}
                      color="#ffffff"
                      align="center"
                      justify="center"
                      fontSize="10px"
                      fontWeight="700"
                      fontFamily="var(--font-mono)"
                      shadow="0 1px 2px rgba(0,0,0,0.1)"
                      flexShrink={0}
                    >
                      {student.initials}
                    </Flex>
                    <Box>
                      <Text
                        fontWeight="600"
                        color="var(--text)"
                        fontSize="13px"
                        lineHeight="1.2"
                      >
                        {student.name}
                      </Text>
                      <Text color="var(--text-muted)" fontSize="11px" mt="2px">
                        {student.number}
                      </Text>
                    </Box>
                  </Flex>
                </GridItem>

                {/* Student Code */}
                <GridItem
                  h="100%"
                  borderRight="1px solid var(--grid-line)"
                  px="12px"
                  display="flex"
                  alignItems="center"
                  fontFamily="var(--font-mono)"
                  color="var(--text-muted)"
                  fontSize="12px"
                >
                  {student.code}
                </GridItem>
{/* 
                <GridItem
                  h="100%"
                  borderRight="1px solid var(--grid-line)"
                  px="12px"
                  display="flex"
                  alignItems="center"
                >
                  <StatusBadge status={student.today} />
                </GridItem>

                <GridItem
                  h="100%"
                  borderRight="1px solid var(--grid-line)"
                  px="12px"
                  display="flex"
                  alignItems="center"
                >
                  <ProgressBar value={student.attendance} type="attendance" />
                </GridItem>

                <GridItem
                  h="100%"
                  borderRight="1px solid var(--grid-line)"
                  px="12px"
                  display="flex"
                  alignItems="center"
                >
                  <ProgressBar value={student.homework} type="work" />
                </GridItem>

                <GridItem
                  h="100%"
                  borderRight="1px solid var(--grid-line)"
                  px="12px"
                  display="flex"
                  flexDirection="column"
                  justifyContent="center"
                  py="6px"
                >
                  <Box mb="4px">
                    <ProgressBar value={student.quizzes} type="work" />
                  </Box>
                  <Flex
                    gap="8px"
                    color="var(--text-secondary)"
                    fontFamily="var(--font-mono)"
                    fontSize="11px"
                    align="center"
                  >
                    <Text
                      fontWeight="700"
                      color={
                        student.grade === "A" || student.grade === "B+"
                          ? "var(--ok-text)"
                          : student.grade === "D"
                            ? "var(--warn-text)"
                            : "var(--bad-text)"
                      }
                    >
                      {student.grade}
                    </Text>
                    <Text color="var(--text-faint)">·</Text>
                    <Text>{student.overall}% overall</Text>
                  </Flex>
                </GridItem> */}

                {/* Actions */}
                <GridItem display="flex" justifyContent="center">
                  <Flex
                    as="button"
                    w="26px"
                    h="26px"
                    align="center"
                    justify="center"
                    border="1px solid var(--border-strong)"
                    borderRadius="var(--radius-sm)"
                    color="var(--text-muted)"
                    bg="var(--panel)"
                    cursor="pointer"
                    transition="all 0.12s ease"
                    _hover={{
                      bg: "var(--bg-muted)",
                      color: "var(--text)",
                      borderColor: "var(--border-strong)",
                    }}
                  >
                    <Ellipsis size={14} />
                  </Flex>
                </GridItem>
              </Grid>
            ))
          )}
        </Box>
      </Box>
    </Box>
  );
}
