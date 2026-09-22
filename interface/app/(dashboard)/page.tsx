"use client";

import { Download, Plus } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";

import StudentTable from "@/components/dashboard/StudentTable";
import { students } from "@/data/students";

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Tuesday Group"
        subtitle={`${students.length} Students in this group.`}
        actions={[
          {
            label: "Add student",
            icon: Plus,
            primary: true,
            onClick: () => console.log("Add student triggered"),
          },
        ]}
      />

      {/* Student Roster Table */}
      <StudentTable students={students} />
    </>
  );
}
