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
import CreateLectureModal from "@/components/modals/CreateLectureModal";
import { useGroup } from "@/context/group-context";
import { clientProxy } from "@/lib/client-proxy";
import { Student } from "@/types/student";
import { Lecture } from "@/types/lecture";
import {
  DashboardTab,
  LectureSession,
  mapLectureToSession,
} from "@/types/dashboard-grid";

export default function DashboardPage() {
  const { selectedGroup, isLoadingGroups } = useGroup();
  const [activeTab, setActiveTab] = useState<DashboardTab>("students");
  const [selectedLecture, setSelectedLecture] =
    useState<LectureSession | null>(null);
  const [fetchedGroup, setFetchedGroup] = useState<{
    id: number;
    students: Student[];
    lectures: Lecture[];
  } | null>(null);
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [isCreateLectureOpen, setIsCreateLectureOpen] = useState(false);

  const isCurrentGroupLoaded =
    selectedGroup !== null && fetchedGroup?.id === selectedGroup.id;
  const isLoadingGroupData = selectedGroup !== null && !isCurrentGroupLoaded;

  const students = useMemo(() => {
    return isCurrentGroupLoaded && fetchedGroup ? fetchedGroup.students : [];
  }, [isCurrentGroupLoaded, fetchedGroup]);

  const rawLectures = useMemo(() => {
    return isCurrentGroupLoaded && fetchedGroup ? fetchedGroup.lectures : [];
  }, [isCurrentGroupLoaded, fetchedGroup]);

  const lectureSessions = useMemo(() => {
    return rawLectures.map((lec, idx) => mapLectureToSession(lec, idx));
  }, [rawLectures]);

  const currentGroupId = selectedGroup?.id ?? null;
  const [prevGroupId, setPrevGroupId] = useState<number | null>(currentGroupId);

  if (currentGroupId !== prevGroupId) {
    setPrevGroupId(currentGroupId);
    setSelectedLecture(null);
  }

  useEffect(() => {
    if (!selectedGroup) {
      return;
    }

    let isMounted = true;
    async function fetchGroupData() {
      const [studentsRes, lecturesRes] = await Promise.all([
        clientProxy<Student[]>(`/api/groups/${selectedGroup!.id}/students`),
        clientProxy<Lecture[]>(`/api/groups/${selectedGroup!.id}/lectures`),
      ]);

      if (isMounted) {
        setFetchedGroup({
          id: selectedGroup!.id,
          students:
            studentsRes.data && Array.isArray(studentsRes.data)
              ? studentsRes.data
              : [],
          lectures:
            lecturesRes.data && Array.isArray(lecturesRes.data)
              ? lecturesRes.data
              : [],
        });
      }
    }

    fetchGroupData();

    return () => {
      isMounted = false;
    };
  }, [selectedGroup]);

  // Tab badge counts
  const tabCounts = useMemo(() => {
    return {
      students: students.length,
      lectures: lectureSessions.length,
    };
  }, [students.length, lectureSessions.length]);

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
            : `${lectureSessions.length} lecture${lectureSessions.length === 1 ? "" : "s"} scheduled for ${selectedGroup.name}.`,
          actions: selectedLecture
            ? []
            : [
                {
                  label: "Add lecture",
                  icon: Plus,
                  primary: true,
                  onClick: () => setIsCreateLectureOpen(true),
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
        onChange={handleTabChange}
        counts={tabCounts}
      />

      {isLoadingGroupData ? (
        <Flex justify="center" align="center" minH="240px">
          <Spinner size="md" color="var(--accent)" borderWidth="2.5px" />
        </Flex>
      ) : (
        <>
          {/* Tab 1: Students Roster View */}
          {activeTab === "students" && (
            <Box>
              <StudentTable
                students={students}
                onStudentUpdated={(updatedStudent) => {
                  setFetchedGroup((prev) =>
                    prev && prev.id === selectedGroup.id
                      ? {
                          ...prev,
                          students: prev.students.map((s) =>
                            s.id === updatedStudent.id ? updatedStudent : s
                          ),
                        }
                      : prev
                  );
                }}
              />
            </Box>
          )}

          {/* Tab 2: Lectures List View */}
          {activeTab === "lectures" && !selectedLecture && (
            <LectureList
              lectures={lectureSessions}
              onSelectLecture={setSelectedLecture}
              onCreateLecture={() => setIsCreateLectureOpen(true)}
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
              ? {
                  ...prev,
                  students: [...prev.students, newStudent],
                }
              : {
                  id: selectedGroup.id,
                  students: [newStudent],
                  lectures: [],
                }
          );
        }}
      />

      {/* Create Lecture Modal */}
      <CreateLectureModal
        isOpen={isCreateLectureOpen}
        onClose={() => setIsCreateLectureOpen(false)}
        group={selectedGroup}
        onLectureCreated={(newLecture) => {
          setFetchedGroup((prev) =>
            prev && prev.id === selectedGroup.id
              ? {
                  ...prev,
                  lectures: [...prev.lectures, newLecture],
                }
              : {
                  id: selectedGroup.id,
                  students: [],
                  lectures: [newLecture],
                }
          );
        }}
      />
    </>
  );
}
