"use client";

import { Box, Flex, Spinner, Text } from "@chakra-ui/react";

export default function Loading() {
  return (
    <Flex
      minH="100vh"
      w="100%"
      align="center"
      justify="center"
      bg="var(--bg)"
      color="var(--text)"
      direction="column"
      gap="16px"
      p="24px"
    >
      <Spinner
        size="xl"
        color="var(--accent)"
        borderWidth="3px"
        animationDuration="0.75s"
      />
      <Box textAlign="center">
        <Text
          fontSize="14px"
          fontWeight="600"
          color="var(--text)"
          letterSpacing="-0.01em"
        >
          Loading
        </Text>
        <Text fontSize="12px" color="var(--text-muted)" mt="2px">
          Please wait a moment...
        </Text>
      </Box>
    </Flex>
  );
}
