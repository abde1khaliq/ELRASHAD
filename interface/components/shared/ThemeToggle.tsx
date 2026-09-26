"use client";

import { useColorMode } from "@/components/ui/color-mode";
import { Flex, Text } from "@chakra-ui/react";
import { Sun, Moon } from "lucide-react";
import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

interface ThemeToggleProps {
  showLabel?: boolean;
  size?: "sm" | "md";
}

export default function ThemeToggle({
  showLabel = false,
  size = "sm",
}: ThemeToggleProps) {
  const { colorMode, toggleColorMode } = useColorMode();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!mounted) {
    return (
      <Flex
        w={size === "sm" ? "32px" : "38px"}
        h={size === "sm" ? "32px" : "38px"}
        borderRadius="var(--radius)"
        align="center"
        justify="center"
        color="var(--text-muted)"
      />
    );
  }

  const isDark = colorMode === "dark";

  return (
    <Flex
      as="button"
      onClick={toggleColorMode}
      align="center"
      justify={showLabel ? "flex-start" : "center"}
      gap="9px"
      w={showLabel ? "100%" : size === "sm" ? "32px" : "38px"}
      h={size === "sm" ? "32px" : "38px"}
      px={showLabel ? "12px" : "0"}
      borderRadius="var(--radius)"
      bg="var(--bg-muted)"
      color="var(--text)"
      border="1px solid var(--border)"
      cursor="pointer"
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      transition="all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)"
      _hover={{
        bg: "var(--bg-hover)",
        borderColor: "var(--border-strong)",
        transform: "scale(1.04)",
        boxShadow: isDark
          ? "0 0 12px rgba(99, 102, 241, 0.25)"
          : "0 0 12px rgba(245, 158, 11, 0.25)",
      }}
      _active={{
        transform: "scale(0.96)",
      }}
    >
      <Flex
        align="center"
        justify="center"
        position="relative"
        w="18px"
        h="18px"
        transition="transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)"
        transform={isDark ? "rotate(180deg)" : "rotate(0deg)"}
      >
        {isDark ? (
          <Moon
            size={16}
            style={{
              color: "oklch(0.78 0.16 262)",
              filter: "drop-shadow(0 0 4px rgba(129, 140, 248, 0.5))",
              transition: "opacity 0.2s ease, transform 0.3s ease",
            }}
          />
        ) : (
          <Sun
            size={16}
            style={{
              color: "oklch(0.72 0.18 75)",
              filter: "drop-shadow(0 0 4px rgba(245, 158, 11, 0.5))",
              transition: "opacity 0.2s ease, transform 0.3s ease",
            }}
          />
        )}
      </Flex>

      {showLabel && (
        <Text fontSize="12.5px" fontWeight="500" color="var(--text-secondary)">
          {isDark ? "Light Mode" : "Dark Mode"}
        </Text>
      )}
    </Flex>
  );
}
