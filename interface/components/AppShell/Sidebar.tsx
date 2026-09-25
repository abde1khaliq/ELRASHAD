"use client";

import { useState } from "react";
import { Box, Flex, Spinner, Text } from "@chakra-ui/react";
import { Plus, Settings } from "lucide-react";
import { useGroup } from "@/context/group-context";
import CreateGroupModal from "@/components/modals/CreateGroupModal";

const GROUP_COLORS = [
  "oklch(0.55 0.16 264)",
  "var(--ok)",
  "var(--accent)",
  "var(--warn)",
  "oklch(0.65 0.2 140)",
];

export default function Sidebar() {
  const { groups, selectedGroup, setSelectedGroup, isLoadingGroups } =
    useGroup();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  return (
    <>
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
            onClick={() => setIsCreateModalOpen(true)}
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

          {isLoadingGroups ? (
            <Flex align="center" justify="center" py="20px">
              <Spinner size="sm" color="var(--accent)" />
            </Flex>
          ) : groups.length === 0 ? (
            <Box px="12px" py="10px">
              <Text fontSize="12px" color="var(--text-muted)">
                No groups found
              </Text>
            </Box>
          ) : (
            <Flex direction="column" gap="2px">
              {groups.map((group, index) => {
                const active = selectedGroup?.id === group.id;
                const color = GROUP_COLORS[index % GROUP_COLORS.length];
                return (
                  <Flex
                    key={group.id}
                    as="button"
                    h="32px"
                    w="100%"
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
                    onClick={() => setSelectedGroup(group)}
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
                    <Text truncate textAlign="left">
                      {group.name}
                    </Text>
                  </Flex>
                );
              })}
            </Flex>
          )}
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

      <CreateGroupModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </>
  );
}
