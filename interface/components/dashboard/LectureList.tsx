"use client";

import { useMemo, useState } from "react";
import {
  Box,
  Button,
  Flex,
  Grid,
  Input,
  Text,
} from "@chakra-ui/react";
import {
  Search,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  ArrowRight,
  Sparkles,
  Plus,
} from "lucide-react";
import { LectureSession, DEFAULT_QUIZZES, DEFAULT_ASSIGNMENTS } from "@/types/dashboard-grid";

interface LectureListProps {
  lectures: LectureSession[];
  onSelectLecture: (lecture: LectureSession) => void;
  onCreateLecture?: () => void;
  studentsCount?: number;
}

export default function LectureList({
  lectures,
  onSelectLecture,
  onCreateLecture,
  studentsCount = 0,
}: LectureListProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredLectures = useMemo(() => {
    if (!searchQuery.trim()) return lectures;
    const q = searchQuery.toLowerCase();
    return lectures.filter(
      (lec) =>
        lec.title.toLowerCase().includes(q) ||
        `lecture ${lec.number}`.includes(q) ||
        `l${lec.number}`.includes(q) ||
        lec.date.toLowerCase().includes(q)
    );
  }, [lectures, searchQuery]);

  return (
    <Box>
      {/* Controls Bar */}
      <Flex
        justify="space-between"
        align="center"
        gap="12px"
        mb="18px"
        wrap="wrap"
      >
        <Flex align="center" gap="8px" flex="1" maxW="320px">
          <Flex
            align="center"
            w="100%"
            h="36px"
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
              placeholder="Search lectures (title, number, date)..."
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

        <Text fontSize="12.5px" color="var(--text-secondary)" fontWeight="500">
          Showing <Text as="span" fontWeight="700" color="var(--text)">{filteredLectures.length}</Text> of {lectures.length} lectures
        </Text>
      </Flex>

      {/* Lectures Grid */}
      {filteredLectures.length === 0 ? (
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
            {lectures.length === 0
              ? "No lectures created for this group yet"
              : "No lectures matching your search"}
          </Text>
          <Text fontSize="12px" color="var(--text-muted)" mt="4px">
            {lectures.length === 0
              ? "Lectures added to this group will appear here."
              : "Try adjusting your search query to find the lecture session."}
          </Text>

          {lectures.length === 0 && onCreateLecture && (
            <Button
              size="sm"
              mt="16px"
              h="34px"
              px="16px"
              fontSize="12.5px"
              fontWeight="600"
              borderRadius="var(--radius)"
              bg="var(--accent)"
              color="#ffffff"
              cursor="pointer"
              onClick={onCreateLecture}
              _hover={{
                bg: "var(--accent-hover)",
              }}
            >
              <Plus size={14} style={{ marginRight: "6px" }} />
              Create Lecture
            </Button>
          )}
        </Box>
      ) : (
        <Grid
          templateColumns={{
            base: "1fr",
            md: "repeat(2, 1fr)",
            lg: "repeat(3, 1fr)",
            xl: "repeat(4, 1fr)",
          }}
          gap="16px"
        >
          {filteredLectures.map((lecture) => {
            const hasQuiz = lecture.number <= DEFAULT_QUIZZES.length;
            const hasHomework = lecture.number <= DEFAULT_ASSIGNMENTS.length;

            return (
              <Box
                key={lecture.id}
                as="button"
                onClick={() => onSelectLecture(lecture)}
                display="flex"
                flexDirection="column"
                justifyContent="space-between"
                textAlign="left"
                p="18px"
                minH="160px"
                bg="var(--panel)"
                border="1px solid var(--border)"
                borderRadius="var(--radius-md)"
                shadow="var(--shadow-sm)"
                cursor="pointer"
                position="relative"
                overflow="hidden"
                transition="all 0.18s cubic-bezier(0.4, 0, 0.2, 1)"
                _hover={{
                  borderColor: "var(--accent)",
                  transform: "translateY(-2px)",
                  shadow: "var(--shadow)",
                  "& .lecture-arrow": {
                    transform: "translateX(3px)",
                    color: "var(--accent)",
                  },
                }}
              >
                {/* Top Row: Lecture Badge & Date */}
                <Box w="100%">
                  <Flex justify="space-between" align="center" mb="10px">
                    <Flex
                      align="center"
                      gap="5px"
                      px="8px"
                      py="2px"
                      borderRadius="999px"
                      bg="var(--accent-soft)"
                      color="var(--accent-text)"
                      border="1px solid var(--accent-border)"
                      fontSize="11px"
                      fontWeight="700"
                      fontFamily="var(--font-mono)"
                    >
                      <Sparkles size={11} />
                      Lecture {lecture.number}
                    </Flex>
                    <Text
                      fontSize="11.5px"
                      color="var(--text-muted)"
                      fontFamily="var(--font-mono)"
                      fontWeight="500"
                    >
                      {lecture.date}
                    </Text>
                  </Flex>

                  {/* Title */}
                  <Text
                    fontSize="14.5px"
                    fontWeight="600"
                    color="var(--text)"
                    lineHeight="1.35"
                    mb="14px"
                  >
                    {lecture.title}
                  </Text>
                </Box>

                {/* Bottom Row: Modules & Action Link */}
                <Box w="100%" pt="12px" borderTop="1px solid var(--grid-line)">
                  <Flex justify="space-between" align="center">
                    <Flex align="center" gap="6px">
                      <Flex
                        align="center"
                        gap="3px"
                        fontSize="10.5px"
                        fontWeight="600"
                        color="var(--ok-text)"
                        bg="var(--ok-soft)"
                        px="6px"
                        py="2px"
                        borderRadius="var(--radius-sm)"
                        title="Attendance tracking available"
                      >
                        <CalendarCheck size={11} />
                        Roll
                      </Flex>

                      {hasQuiz && (
                        <Flex
                          align="center"
                          gap="3px"
                          fontSize="10.5px"
                          fontWeight="600"
                          color="var(--accent-text)"
                          bg="var(--accent-soft)"
                          px="6px"
                          py="2px"
                          borderRadius="var(--radius-sm)"
                          title="Quiz available"
                        >
                          <GraduationCap size={11} />
                          Quiz
                        </Flex>
                      )}

                      {hasHomework && (
                        <Flex
                          align="center"
                          gap="3px"
                          fontSize="10.5px"
                          fontWeight="600"
                          color="var(--warn-text)"
                          bg="var(--warn-soft)"
                          px="6px"
                          py="2px"
                          borderRadius="var(--radius-sm)"
                          title="Homework assignment available"
                        >
                          <BookOpen size={11} />
                          HW
                        </Flex>
                      )}
                    </Flex>

                    <Flex
                      align="center"
                      gap="4px"
                      fontSize="11.5px"
                      fontWeight="600"
                      color="var(--text-secondary)"
                      className="lecture-arrow"
                      transition="transform 0.15s ease, color 0.15s ease"
                    >
                      <ArrowRight size={13} />
                    </Flex>
                  </Flex>
                </Box>
              </Box>
            );
          })}
        </Grid>
      )}
    </Box>
  );
}
