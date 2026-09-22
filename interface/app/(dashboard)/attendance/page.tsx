"use client";

import { Box, Flex, Text } from "@chakra-ui/react";
import { CalendarDays } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";

export default function AttendancePage() {
  return (
    <>
      <PageHeader
        title="Attendance Tracking"
        subtitle="Period 1 — Algebra II · Daily attendance & log history"
      />

      <Box
        border="1px solid var(--border)"
        borderRadius="var(--radius-md)"
        bg="var(--panel)"
        p="48px 24px"
        textAlign="center"
        shadow="var(--shadow-sm)"
      >
        <Flex
          w="48px"
          h="48px"
          borderRadius="50%"
          bg="var(--accent-soft)"
          color="var(--accent)"
          align="center"
          justify="center"
          mx="auto"
          mb="16px"
        >
          <CalendarDays size={24} />
        </Flex>
        <Text fontSize="16px" fontWeight="600" color="var(--text)">
          Attendance Management
        </Text>
        <Text fontSize="13px" color="var(--text-muted)" mt="6px" maxW="400px" mx="auto">
          Detailed calendar view, bulk roll calls, and exportable attendance reports are coming soon.
        </Text>
      </Box>
    </>
  );
}
