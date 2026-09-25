"use client";

import { Box, Flex, Grid, GridItem, Image, Text } from "@chakra-ui/react";
import { Ellipsis } from "lucide-react";
import { Student } from "@/types/student";
import { DEFAULT_PROFILE_PICTURE } from "@/lib/constants";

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
        <Box minW="720px">
          {/* Table Header */}
          <Grid
            templateColumns="40px minmax(260px, 2fr) 120px 48px"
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
              "",
            ].map((h, i) => (
              <GridItem
                key={`${h}-${i}`}
                h="100%"
                display="flex"
                alignItems="center"
                px="12px"
                borderRight={i < 2 ? "1px solid var(--grid-line)" : "0"}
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

              return (
                <Grid
                  key={student.id}
                  templateColumns="40px minmax(260px, 2fr) 120px 48px"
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
                        {student.phone_number && (
                          <Text
                            color="var(--text-muted)"
                            fontSize="11px"
                            mt="2px"
                            fontFamily="var(--font-mono)"
                          >
                            {student.phone_number}
                          </Text>
                        )}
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
                    color={student.code != null ? "var(--text)" : "var(--text-muted)"}
                    fontSize="12px"
                  >
                    {displayCode}
                  </GridItem>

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
              );
            })
          )}
        </Box>
      </Box>
    </Box>
  );
}
