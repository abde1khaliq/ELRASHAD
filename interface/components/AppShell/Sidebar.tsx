"use client";

import { Box, Flex, Text } from "@chakra-ui/react";
import { Plus, Settings } from "lucide-react";

const classList = [
  { color: "oklch(0.55 0.16 264)", label: "Tuesday Group", active: true },
  { color: "var(--ok)", label: "Monday Group", active: false },
];

export default function Sidebar() {
  return (
    <Box
      as="aside"
      w="var(--sidebar-w)"
      minW="var(--sidebar-w)"
      borderRight="1px solid var(--border)"
      bg="var(--bg-subtle)"
      minH="100vh"
      display="flex"
      flexDirection="column"
      position="sticky"
      top="0"
      h="100vh"
      overflowY="auto"
      userSelect="none"
    >
      {/* Brand Header */}
      <Flex
        h="var(--topbar-h)"
        px="16px"
        align="center"
        gap="10px"
        borderBottom="1px solid var(--border)"
      >
        <Text
          fontWeight="700"
          fontSize="14px"
          letterSpacing="-0.01em"
          color="var(--text)"
        >
          ELRASHAD
        </Text>
      </Flex>

      <Box px="10px" pt="14px" flex="1">
        {/* Create Group Button */}
        <Flex
          as="button"
          w="100%"
          h="34px"
          px="12px"
          mb="16px"
          align="center"
          justify="center"
          gap="8px"
          borderRadius="var(--radius)"
          bg="var(--accent)"
          color="#ffffff"
          fontWeight="600"
          fontSize="12.5px"
          cursor="pointer"
          transition="all 0.12s ease"
          _hover={{
            bg: "var(--accent-hover)",
            transform: "translateY(-1px)",
            shadow: "var(--shadow-sm)",
          }}
          _active={{
            transform: "translateY(0)",
          }}
        >
          <Plus size={15} strokeWidth={2.2} />
          <Text>Create Group</Text>
        </Flex>

        {/* Groups Section */}
        <Text
          mb="8px"
          px="12px"
          fontSize="11px"
          fontWeight="700"
          color="var(--text-muted)"
          textTransform="uppercase"
          letterSpacing="0.06em"
        >
          Groups
        </Text>
        <Flex direction="column" gap="2px">
          {classList.map(({ color, label, active }) => (
            <Flex
              key={label}
              h="32px"
              px="12px"
              align="center"
              gap="10px"
              borderRadius="var(--radius)"
              bg={active ? "var(--bg-muted)" : "transparent"}
              fontWeight={active ? "600" : "500"}
              fontSize="12.5px"
              color={active ? "var(--text)" : "var(--text-secondary)"}
              cursor="pointer"
              transition="all 0.12s ease"
              _hover={{
                bg: "var(--bg-muted)",
                color: "var(--text)",
              }}
            >
              <Box
                w="8px"
                h="8px"
                borderRadius="2px"
                bg={color}
                flexShrink={0}
              />
              <Text truncate>{label}</Text>
            </Flex>
          ))}
        </Flex>
      </Box>

      {/* Footer / Settings */}
      <Box p="12px" borderTop="1px solid var(--border)">
        <Flex
          h="34px"
          px="12px"
          align="center"
          gap="10px"
          borderRadius="var(--radius)"
          color="var(--text-secondary)"
          fontWeight="500"
          fontSize="13px"
          cursor="pointer"
          transition="all 0.12s ease"
          _hover={{
            bg: "var(--bg-muted)",
            color: "var(--text)",
          }}
        >
          <Settings size={16} strokeWidth={1.8} />
          <Text>Settings</Text>
        </Flex>
      </Box>
    </Box>
  );
}
