"use client";

import { Box, Flex } from "@chakra-ui/react";
import Sidebar from "@/components/AppShell/Sidebar";
import Topbar from "@/components/AppShell/Topbar";
import { GroupProvider } from "@/context/group-context";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <GroupProvider>
      <Flex
        minH="100vh"
        bg="var(--bg)"
        color="var(--text)"
        fontFamily="var(--font-sans)"
        fontSize="13.5px"
      >
        <Sidebar />
        <Box
          as="main"
          flex="1"
          minW="0"
          display="flex"
          flexDirection="column"
          minH="100vh"
          bg="var(--bg)"
        >
          <Topbar />
          <Box
            flex="1"
            px={{ base: "14px", sm: "18px", md: "24px" }}
            pt={{ base: "16px", md: "24px" }}
            pb={{ base: "24px", md: "40px" }}
            maxW="100%"
          >
            {children}
          </Box>
        </Box>
      </Flex>
    </GroupProvider>
  );
}
