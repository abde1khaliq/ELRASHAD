"use client";

import { Box, Flex, Text } from "@chakra-ui/react";
import { LucideIcon } from "lucide-react";

export interface PageHeaderAction {
  label: string;
  icon?: LucideIcon;
  primary?: boolean;
  onClick?: () => void;
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: PageHeaderAction[];
}

export default function PageHeader({
  title,
  subtitle,
  actions,
}: PageHeaderProps) {
  return (
    <Flex
      justify="space-between"
      align={{ base: "flex-start", sm: "flex-end" }}
      direction={{ base: "column", sm: "row" }}
      gap="16px"
      mb="20px"
    >
      <Box>
        <Text
          fontSize="22px"
          fontWeight="700"
          color="var(--text)"
          letterSpacing="-0.02em"
          lineHeight="1.2"
        >
          {title}
        </Text>
        {subtitle && (
          <Text
            mt="4px"
            color="var(--text-muted)"
            fontSize="13px"
            fontWeight="500"
          >
            {subtitle}
          </Text>
        )}
      </Box>

      {actions && actions.length > 0 && (
        <Flex gap="10px" align="center" wrap="wrap">
          {actions.map((action, idx) => {
            const Icon = action.icon;
            return (
              <Flex
                key={idx}
                as="button"
                onClick={action.onClick}
                h="34px"
                px="14px"
                borderRadius="var(--radius)"
                align="center"
                gap="8px"
                fontWeight="600"
                fontSize="13px"
                cursor="pointer"
                transition="all 0.12s ease"
                bg={action.primary ? "var(--accent)" : "var(--panel)"}
                color={action.primary ? "#ffffff" : "var(--text)"}
                border={
                  action.primary
                    ? "1px solid var(--accent)"
                    : "1px solid var(--border-strong)"
                }
                _hover={{
                  bg: action.primary ? "var(--accent-hover)" : "var(--bg-muted)",
                  borderColor: action.primary
                    ? "var(--accent-hover)"
                    : "var(--border-strong)",
                  transform: "translateY(-1px)",
                  shadow: "var(--shadow-sm)",
                }}
                _active={{
                  transform: "translateY(0)",
                }}
              >
                {Icon && <Icon size={15} strokeWidth={2} />}
                <Text>{action.label}</Text>
              </Flex>
            );
          })}
        </Flex>
      )}
    </Flex>
  );
}
