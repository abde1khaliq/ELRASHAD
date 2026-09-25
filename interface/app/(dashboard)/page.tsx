"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, CalendarCheck, GraduationCap, BookOpen } from "lucide-react";
import { Box, Flex, SimpleGrid, Spinner, Text } from "@chakra-ui/react";
import PageHeader from "@/components/shared/PageHeader";
import StudentTable from "@/components/dashboard/StudentTable";
import AttendanceTable from "@/components/dashboard/AttendanceTable";
import QuizTable from "@/components/dashboard/QuizTable";
import HomeworkTable from "@/components/dashboard/HomeworkTable";
import GroupTabs from "@/components/dashboard/GroupTabs";
import MetricCard from "@/components/dashboard/MetricCard";
import AddStudentModal from "@/components/modals/AddStudentModal";
import { useGroup } from "@/context/group-context";
import { clientProxy } from "@/lib/client-proxy";
import { Student } from "@/types/student";
import { DashboardTab } from "@/types/dashboard-grid";

export default function DashboardPage() {
  const { selectedGroup, isLoadingGroups } = useGroup();
  const [activeTab, setActiveTab] = useState<DashboardTab>("students");
  const [fetchedGroup, setFetchedGroup] = useState<{
    id: number;
    students: Student[];
  } | null>(null);
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);

  const isCurrentGroupLoaded =
    selectedGroup !== null && fetchedGroup?.id === selectedGroup.id;
  const isLoadingStudents = selectedGroup !== null && !isCurrentGroupLoaded;
  
  const students = useMemo(() => {
    return isCurrentGroupLoaded && fetchedGroup ? fetchedGroup.students : [];
  }, [isCurrentGroupLoaded, fetchedGroup]);

  useEffect(() => {
    if (!selectedGroup) {
      return;
    }

    let isMounted = true;
    async function fetchStudents() {
      const res = await clientProxy<Student[]>(
        `/api/groups/${selectedGroup!.id}/students`
      );
      if (isMounted) {
        setFetchedGroup({
          id: selectedGroup!.id,
          students: res.data && Array.isArray(res.data) ? res.data : [],
        });
      }
    }

    fetchStudents();

    return () => {
      isMounted = false;
    };
  }, [selectedGroup]);

  // Tab Badge counts
  const tabCounts = useMemo(() => {
    return {
      students: students.length,
      attendanceRate: students.length > 0 ? "92%" : undefined,
      quizzes: 4,
      homework: 4,
    };
  }, [students]);

  if (isLoadingGroups) {
    return (
      <Flex justify="center" align="center" minH="300px">
        <Spinner size="lg" color="var(--accent)" borderWidth="3px" />
      </Flex>
    );
  }

  if (!selectedGroup) {
    return (
      <Box
        p="40px"
        textAlign="center"
        border="1px dashed var(--border)"
        borderRadius="var(--radius-md)"
      >
        <Text fontSize="14px" color="var(--text-muted)">
          No group selected. Create or select a group from the sidebar.
        </Text>
      </Box>
    );
  }

  // Header Subtitle & Action depending on active tab
  const getHeaderConfig = () => {
    switch (activeTab) {
      case "students":
        return {
          subtitle: `${students.length} Student${students.length === 1 ? "" : "s"} enrolled in this group.`,
          actions: [
            {
              label: "Add student",
              icon: Plus,
              primary: true,
              onClick: () => setIsAddStudentOpen(true),
            },
          ],
        };
      case "attendance":
        return {
          subtitle: `Lecture attendance sessions, roll calls & absence records.`,
          actions: [
            {
              label: "Record Attendance",
              icon: CalendarCheck,
              primary: true,
              onClick: () => {
                // Placeholder action for recording attendance
              },
            },
          ],
        };
      case "quizzes":
        return {
          subtitle: `Assessment marks, quiz history, and overall grade distribution.`,
          actions: [
            {
              label: "Create Quiz",
              icon: GraduationCap,
              primary: true,
              onClick: () => {
                // Placeholder action for creating quiz
              },
            },
          ],
        };
      case "homework":
        return {
          subtitle: `Homework assignments, student submissions & grading progress.`,
          actions: [
            {
              label: "New Assignment",
              icon: BookOpen,
              primary: true,
              onClick: () => {
                // Placeholder action for creating assignment
              },
            },
          ],
        };
    }
  };

  const headerConfig = getHeaderConfig();

  return (
    <>
      <PageHeader
        title={selectedGroup.name}
        subtitle={headerConfig.subtitle}
        actions={headerConfig.actions}
      />

      {/* Segmented Group Tabs */}
      <GroupTabs
        activeTab={activeTab}
        onChange={setActiveTab}
        counts={tabCounts}
      />

      {isLoadingStudents ? (
        <Flex justify="center" align="center" minH="240px">
          <Spinner size="md" color="var(--accent)" borderWidth="2.5px" />
        </Flex>
      ) : (
        <>
          {/* Tab 1: Students Roster View */}
          {activeTab === "students" && (
            <Box>
              <StudentTable students={students} />
            </Box>
          )}

          {/* Tab 2: Attendance Matrix Grid */}
          {activeTab === "attendance" && (
            <AttendanceTable students={students} />
          )}

          {/* Tab 3: Quizzes Matrix Grid */}
          {activeTab === "quizzes" && (
            <QuizTable students={students} />
          )}

          {/* Tab 4: Homework Matrix Grid */}
          {activeTab === "homework" && (
            <HomeworkTable students={students} />
          )}
        </>
      )}

      {/* Add Student Modal */}
      <AddStudentModal
        isOpen={isAddStudentOpen}
        onClose={() => setIsAddStudentOpen(false)}
        group={selectedGroup}
        onStudentAdded={(newStudent) => {
          setFetchedGroup((prev) =>
            prev && prev.id === selectedGroup.id
              ? { ...prev, students: [...prev.students, newStudent] }
              : { id: selectedGroup.id, students: [newStudent] }
          );
        }}
      />
    </>
  );
}
