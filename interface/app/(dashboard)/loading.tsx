"use client";

import { Flex, Spinner, Text } from "@chakra-ui/react";

export default function DashboardLoading() {
  return (
    <Flex
      w="100%"
      h="calc(100vh - var(--topbar-h) - 100px)"
      align="center"
      justify="center"
      direction="column"
      gap="14px"
    >
      <Spinner
        size="lg"
        color="var(--accent)"
        borderWidth="3px"
        animationDuration="0.75s"
      />
      <Text fontSize="13px" color="var(--text-muted)" fontWeight="500">
        Loading dashboard...
      </Text>
    </Flex>
  );
}
