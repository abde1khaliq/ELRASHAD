"use client";

import { Box, Flex } from "@chakra-ui/react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Flex
      minH="100vh"
      align="center"
      justify="center"
      bg="var(--bg-subtle)"
      color="var(--text)"
      fontFamily="var(--font-sans)"
      px="16px"
      py="40px"
    >
      <Box
        w="100%"
        maxW="420px"
        bg="var(--panel)"
        border="1px solid var(--border)"
        borderRadius="var(--radius-lg)"
        p={{ base: "24px", sm: "32px" }}
        shadow="var(--shadow-lg)"
      >
        {children}
      </Box>
    </Flex>
  );
}
