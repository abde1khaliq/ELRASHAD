"use client";

import { Box, Text } from "@chakra-ui/react";

interface MetricCardProps {
  label: string;
  value: string;
  note: string;
  positive?: boolean;
  negative?: boolean;
}

export default function MetricCard({
  label,
  value,
  note,
  positive,
  negative,
}: MetricCardProps) {
  return (
    <Box
      border="1px solid var(--border)"
      borderRadius="var(--radius-md)"
      px="18px"
      py="16px"
      minH="96px"
      bg="var(--panel)"
      shadow="var(--shadow-sm)"
      transition="all 0.15s ease"
      _hover={{
        borderColor: "var(--border-strong)",
        shadow: "var(--shadow)",
      }}
    >
      <Text
        fontSize="11.5px"
        fontWeight="700"
        color="var(--text-muted)"
        textTransform="uppercase"
        letterSpacing="0.05em"
      >
        {label}
      </Text>
      <Text
        fontSize="24px"
        lineHeight="1.2"
        mt="6px"
        fontWeight="600"
        fontFamily="var(--font-mono)"
        color="var(--text)"
        letterSpacing="-0.01em"
      >
        {value}
      </Text>
      <Text
        fontSize="12px"
        fontWeight="500"
        mt="4px"
        color={
          positive
            ? "var(--ok-text)"
            : negative
              ? "var(--bad-text)"
              : "var(--text-muted)"
        }
      >
        {note}
      </Text>
    </Box>
  );
}
