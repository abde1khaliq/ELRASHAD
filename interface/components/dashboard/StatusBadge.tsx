"use client";

import { Box, Flex } from "@chakra-ui/react";

interface StatusBadgeProps {
  status: "Present" | "Late" | "Absent" | string;
}

const statusConfig = {
  Present: {
    bg: "var(--ok-soft)",
    color: "var(--ok-text)",
    dot: "var(--ok)",
  },
  Late: {
    bg: "var(--warn-soft)",
    color: "var(--warn-text)",
    dot: "var(--warn)",
  },
  Absent: {
    bg: "var(--bad-soft)",
    color: "var(--bad-text)",
    dot: "var(--bad)",
  },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config =
    statusConfig[status as keyof typeof statusConfig] || statusConfig.Present;

  return (
    <Flex
      display="inline-flex"
      align="center"
      gap="5px"
      px="8px"
      py="3px"
      borderRadius="999px"
      bg={config.bg}
      color={config.color}
      fontSize="11.5px"
      fontWeight="600"
      lineHeight="1"
    >
      <Box w="6px" h="6px" borderRadius="50%" bg={config.dot} />
      <span>{status}</span>
    </Flex>
  );
}
