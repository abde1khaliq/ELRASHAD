"use client";

import { Box, Flex, Text } from "@chakra-ui/react";

interface ProgressBarProps {
  value: number;
  type: "attendance" | "work";
}

export default function ProgressBar({ value, type }: ProgressBarProps) {
  const color =
    type === "attendance"
      ? "var(--ok)"
      : value >= 75
        ? "var(--ok)"
        : value >= 60
          ? "var(--warn)"
          : value > 0
            ? "var(--bad)"
            : "var(--border-strong)";

  return (
    <Flex align="center" gap="10px" w="100%">
      <Box
        h="6px"
        bg="var(--bg-muted)"
        borderRadius="3px"
        flex="1"
        overflow="hidden"
      >
        <Box
          h="100%"
          width={`${value}%`}
          bg={color}
          borderRadius="3px"
          transition="width 0.3s ease"
        />
      </Box>
      <Text
        w="34px"
        textAlign="right"
        fontFamily="var(--font-mono)"
        color="var(--text-secondary)"
        fontSize="11.5px"
        fontWeight="500"
      >
        {value}%
      </Text>
    </Flex>
  );
}
