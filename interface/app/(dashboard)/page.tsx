"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Box, Flex, Spinner, Text } from "@chakra-ui/react";
import PageHeader from "@/components/shared/PageHeader";
import StudentTable from "@/components/dashboard/StudentTable";
import AddStudentModal from "@/components/modals/AddStudentModal";
import { useGroup } from "@/context/group-context";
import { clientProxy } from "@/lib/client-proxy";
import { Student } from "@/types/student";

export default function DashboardPage() {
  const { selectedGroup, isLoadingGroups } = useGroup();
  const [fetchedGroup, setFetchedGroup] = useState<{
    id: number;
    students: Student[];
  } | null>(null);
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);

  const isCurrentGroupLoaded =
    selectedGroup !== null && fetchedGroup?.id === selectedGroup.id;
  const isLoadingStudents = selectedGroup !== null && !isCurrentGroupLoaded;
  const students = isCurrentGroupLoaded ? fetchedGroup.students : [];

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

  return (
    <>
      <PageHeader
        title={selectedGroup.name}
        subtitle={`${students.length} Student${students.length === 1 ? "" : "s"} in this group.`}
        actions={[
          {
            label: "Add student",
            icon: Plus,
            primary: true,
            onClick: () => setIsAddStudentOpen(true),
          },
        ]}
      />

      {/* Student Roster Table */}
      {isLoadingStudents ? (
        <Flex justify="center" align="center" minH="200px">
          <Spinner size="md" color="var(--accent)" borderWidth="2.5px" />
        </Flex>
      ) : (
        <StudentTable students={students} />
      )}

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
