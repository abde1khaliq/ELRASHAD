"use client";

import { Box, Flex, Text } from "@chakra-ui/react";
import { Users, CalendarCheck, GraduationCap, BookOpen } from "lucide-react";
import { DashboardTab } from "@/types/dashboard-grid";

interface GroupTabsProps {
  activeTab: DashboardTab;
  onChange: (tab: DashboardTab) => void;
  counts?: {
    students?: number;
    attendanceRate?: string;
    quizzes?: number;
    homework?: number;
  };
}

export default function GroupTabs({
  activeTab,
  onChange,
  counts,
}: GroupTabsProps) {
  const tabs = [
    {
      id: "students" as DashboardTab,
      label: "Students",
      icon: Users,
      badge: counts?.students != null ? `${counts.students}` : undefined,
    },
    {
      id: "attendance" as DashboardTab,
      label: "Attendance",
      icon: CalendarCheck,
      badge: counts?.attendanceRate,
    },
    {
      id: "quizzes" as DashboardTab,
      label: "Quizzes",
      icon: GraduationCap,
      badge: counts?.quizzes != null ? `${counts.quizzes}` : undefined,
    },
    {
      id: "homework" as DashboardTab,
      label: "Homework",
      icon: BookOpen,
      badge: counts?.homework != null ? `${counts.homework}` : undefined,
    },
  ];

  return (
    <Box borderBottom="1px solid var(--border)" mb="20px">
      <Flex gap="6px" overflowX="auto" pb="1px" scrollbarWidth="none">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          return (
            <Flex
              key={tab.id}
              as="button"
              onClick={() => onChange(tab.id)}
              align="center"
              gap="8px"
              px="14px"
              py="10px"
              position="relative"
              fontSize="13px"
              fontWeight={isActive ? "600" : "500"}
              color={isActive ? "var(--text)" : "var(--text-secondary)"}
              borderBottom="2px solid"
              borderColor={isActive ? "var(--accent)" : "transparent"}
              cursor="pointer"
              transition="all 0.15s ease"
              _hover={{
                color: "var(--text)",
                bg: isActive ? "transparent" : "var(--bg-muted)",
                borderRadius: isActive ? "0" : "var(--radius-sm)",
              }}
            >
              <Icon
                size={16}
                strokeWidth={isActive ? 2.2 : 1.8}
                color={isActive ? "var(--accent)" : "currentColor"}
              />
              <Text whiteSpace="nowrap">{tab.label}</Text>
              {tab.badge && (
                <Box
                  as="span"
                  px="6px"
                  py="1px"
                  fontSize="11px"
                  fontWeight="600"
                  fontFamily="var(--font-mono)"
                  borderRadius="999px"
                  bg={isActive ? "var(--accent-soft)" : "var(--bg-muted)"}
                  color={isActive ? "var(--accent-text)" : "var(--text-muted)"}
                  border="1px solid"
                  borderColor={
                    isActive ? "var(--accent-border)" : "var(--border)"
                  }
                >
                  {tab.badge}
                </Box>
              )}
            </Flex>
          );
        })}
      </Flex>
    </Box>
  );
}
