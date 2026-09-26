"use client";

import { useState } from "react";
import { Box, Flex, Grid, GridItem, Image, Text } from "@chakra-ui/react";
import { Pencil, Phone } from "lucide-react";
import { Student } from "@/types/student";
import { DEFAULT_PROFILE_PICTURE } from "@/lib/constants";
import EditStudentModal from "@/components/modals/EditStudentModal";

interface StudentTableProps {
  students: Student[];
  onStudentUpdated?: (student: Student) => void;
}

export default function StudentTable({
  students,
  onStudentUpdated,
}: StudentTableProps) {
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const handleStudentUpdated = (updated: Student) => {
    if (onStudentUpdated) {
      onStudentUpdated(updated);
    }
  };

  return (
    <>
      <Box
        border="1px solid var(--border)"
        borderRadius="var(--radius-md)"
        overflow="hidden"
        bg="var(--panel)"
        shadow="var(--shadow-sm)"
      >
        <Box overflowX="auto">
          <Box minW="780px">
            {/* Table Header */}
            <Grid
              templateColumns="40px minmax(200px, 2fr) 140px 190px 90px 52px"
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
                "Phone",
                "Parent Numbers",
                "Code",
                "",
              ].map((h, i) => (
                <GridItem
                  key={`${h}-${i}`}
                  h="100%"
                  display="flex"
                  alignItems="center"
                  px="12px"
                  borderRight={i < 5 ? "1px solid var(--grid-line)" : "0"}
                >
                  {h}
                </GridItem>
              ))}
            </Grid>

            {/* Table Rows */}
            {students.length === 0 ? (
              <Box py="40px" textAlign="center" color="var(--text-muted)">
                <Text fontSize="14px">No students in this group yet.</Text>
              </Box>
            ) : (
              students.map((student, index) => {
                const displayCode =
                  student.code != null ? String(student.code) : "—";
                const hasParentPhones =
                  student.parent_phone_1 || student.parent_phone_2;

                return (
                  <Grid
                    key={student.id}
                    templateColumns="40px minmax(200px, 2fr) 140px 190px 90px 52px"
                    minH="54px"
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
                          <Text
                            color="var(--text-muted)"
                            fontSize="11px"
                            mt="1px"
                          >
                            ID #{student.id}
                          </Text>
                        </Box>
                      </Flex>
                    </GridItem>

                    {/* Student Phone */}
                    <GridItem
                      h="100%"
                      borderRight="1px solid var(--grid-line)"
                      px="12px"
                      display="flex"
                      alignItems="center"
                      fontFamily="var(--font-mono)"
                      color={
                        student.phone_number
                          ? "var(--text)"
                          : "var(--text-muted)"
                      }
                      fontSize="12px"
                    >
                      {student.phone_number ? (
                        <Flex align="center" gap="6px">
                          <Phone size={12} color="var(--text-muted)" />
                          <Text>{student.phone_number}</Text>
                        </Flex>
                      ) : (
                        "—"
                      )}
                    </GridItem>

                    {/* Parent Phone Numbers */}
                    <GridItem
                      h="100%"
                      borderRight="1px solid var(--grid-line)"
                      px="12px"
                      display="flex"
                      alignItems="center"
                      fontFamily="var(--font-mono)"
                      fontSize="11.5px"
                    >
                      {hasParentPhones ? (
                        <Flex direction="column" gap="2px">
                          {student.parent_phone_1 && (
                            <Flex align="center" gap="5px">
                              <Text
                                fontSize="10px"
                                fontWeight="700"
                                color="var(--accent-text)"
                                bg="var(--accent-soft)"
                                px="4px"
                                py="1px"
                                borderRadius="3px"
                              >
                                P1
                              </Text>
                              <Text color="var(--text)">
                                {student.parent_phone_1}
                              </Text>
                            </Flex>
                          )}
                          {student.parent_phone_2 && (
                            <Flex align="center" gap="5px">
                              <Text
                                fontSize="10px"
                                fontWeight="700"
                                color="var(--warning-text, var(--accent-text))"
                                bg="var(--warning-soft, var(--accent-soft))"
                                px="4px"
                                py="1px"
                                borderRadius="3px"
                              >
                                P2
                              </Text>
                              <Text color="var(--text)">
                                {student.parent_phone_2}
                              </Text>
                            </Flex>
                          )}
                        </Flex>
                      ) : (
                        <Text color="var(--text-muted)">—</Text>
                      )}
                    </GridItem>

                    {/* Student Code */}
                    <GridItem
                      h="100%"
                      borderRight="1px solid var(--grid-line)"
                      px="12px"
                      display="flex"
                      alignItems="center"
                      fontFamily="var(--font-mono)"
                      color={
                        student.code != null
                          ? "var(--text)"
                          : "var(--text-muted)"
                      }
                      fontSize="12px"
                    >
                      {displayCode}
                    </GridItem>

                    {/* Actions */}
                    <GridItem display="flex" justifyContent="center">
                      <Flex
                        as="button"
                        w="28px"
                        h="28px"
                        align="center"
                        justify="center"
                        border="1px solid var(--border-strong)"
                        borderRadius="var(--radius-sm)"
                        color="var(--text-secondary)"
                        bg="var(--panel)"
                        cursor="pointer"
                        title="Edit student info"
                        transition="all 0.12s ease"
                        onClick={() => setEditingStudent(student)}
                        _hover={{
                          bg: "var(--accent-soft)",
                          color: "var(--accent-text)",
                          borderColor: "var(--accent)",
                          transform: "scale(1.05)",
                        }}
                        _active={{
                          transform: "scale(0.95)",
                        }}
                      >
                        <Pencil size={13} />
                      </Flex>
                    </GridItem>
                  </Grid>
                );
              })
            )}
          </Box>
        </Box>
      </Box>

      {/* Edit Student Modal */}
      {editingStudent && (
        <EditStudentModal
          key={editingStudent.id}
          isOpen={true}
          onClose={() => setEditingStudent(null)}
          student={editingStudent}
          onStudentUpdated={handleStudentUpdated}
        />
      )}
    </>
  );
}
