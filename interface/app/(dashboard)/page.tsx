"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Box, Flex, Spinner, Text } from "@chakra-ui/react";
import PageHeader from "@/components/shared/PageHeader";
import StudentTable from "@/components/dashboard/StudentTable";
import GroupTabs from "@/components/dashboard/GroupTabs";
import LectureList from "@/components/dashboard/LectureList";
import LectureDetail from "@/components/dashboard/LectureDetail";
import AddStudentModal from "@/components/modals/AddStudentModal";
import { useGroup } from "@/context/group-context";
import { clientProxy } from "@/lib/client-proxy";
import { Student } from "@/types/student";
import {
  DashboardTab,
  DEFAULT_SESSIONS,
  LectureSession,
} from "@/types/dashboard-grid";

export default function DashboardPage() {
  const { selectedGroup, isLoadingGroups } = useGroup();
  const [activeTab, setActiveTab] = useState<DashboardTab>("students");
  const [selectedLecture, setSelectedLecture] =
    useState<LectureSession | null>(null);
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

  // Reset selected lecture when group changes
  useEffect(() => {
    setSelectedLecture(null);
  }, [selectedGroup]);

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

  // Tab badge counts
  const tabCounts = useMemo(() => {
    return {
      students: students.length,
      lectures: DEFAULT_SESSIONS.length,
    };
  }, [students]);

  const handleTabChange = (tab: DashboardTab) => {
    setActiveTab(tab);
    setSelectedLecture(null);
  };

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
      case "lectures":
        return {
          subtitle: selectedLecture
            ? `Lecture ${selectedLecture.number} · ${selectedLecture.title}`
            : `${DEFAULT_SESSIONS.length} lectures scheduled for ${selectedGroup.name}.`,
          actions: [],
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
        onChange={handleTabChange}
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

          {/* Tab 2: Lectures List View */}
          {activeTab === "lectures" && !selectedLecture && (
            <LectureList
              lectures={DEFAULT_SESSIONS}
              studentsCount={students.length}
              onSelectLecture={setSelectedLecture}
            />
          )}

          {/* Tab 2 (Detail): Single Lecture Attendance, Quiz, Homework View */}
          {activeTab === "lectures" && selectedLecture && (
            <LectureDetail
              lecture={selectedLecture}
              students={students}
              onBack={() => setSelectedLecture(null)}
            />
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
