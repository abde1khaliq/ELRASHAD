"use client";

import { Flex, Text } from "@chakra-ui/react";
import { usePathname } from "next/navigation";

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/attendance": "Attendance",
};

export default function Topbar() {
  const pathname = usePathname();
  const currentTitle = pageTitles[pathname] || "Dashboard";

  return (
    <Flex
      as="header"
      h="var(--topbar-h)"
      borderBottom="1px solid var(--border)"
      px="24px"
      align="center"
      justify="space-between"
      bg="var(--bg)"
      position="sticky"
      top="0"
      zIndex="20"
    >
      <Flex gap="8px" align="center" fontSize="13px">
        <Text color="var(--text-secondary)" fontWeight="500">
          Tuesday Group
        </Text>
        <Text color="var(--text-faint)" fontWeight="400">
          /
        </Text>
        <Text fontWeight="600" color="var(--text)">
          {currentTitle}
        </Text>
      </Flex>
    </Flex>
  );
}
