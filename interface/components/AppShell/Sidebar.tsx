"use client";

import { useState } from "react";
import { Box, Flex, Spinner, Text } from "@chakra-ui/react";
import {
  Plus,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useGroup } from "@/context/group-context";
import CreateGroupModal from "@/components/modals/CreateGroupModal";
import ThemeToggle from "@/components/shared/ThemeToggle";

const GROUP_COLORS = [
  "oklch(0.55 0.16 264)",
  "var(--ok)",
  "var(--accent)",
  "var(--warn)",
  "oklch(0.65 0.2 140)",
];

export default function Sidebar() {
  const {
    groups,
    selectedGroup,
    setSelectedGroup,
    isLoadingGroups,
    isSidebarCollapsed,
    toggleSidebar,
  } = useGroup();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const sidebarWidth = isSidebarCollapsed ? "64px" : "var(--sidebar-w)";

  return (
    <>
      <Box
        as="aside"
        w={sidebarWidth}
        minW={sidebarWidth}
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
        transition="width 0.2s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.2s cubic-bezier(0.4, 0, 0.2, 1)"
        style={{
          scrollbarWidth: "none",
        }}
      >
        {/* Brand Header */}
        <Flex
          h="var(--topbar-h)"
          px={isSidebarCollapsed ? "12px" : "16px"}
          align="center"
          justify={isSidebarCollapsed ? "center" : "space-between"}
          borderBottom="1px solid var(--border)"
        >
          {!isSidebarCollapsed && (
            <Text
              fontWeight="700"
              fontSize="14px"
              letterSpacing="-0.01em"
              color="var(--text)"
            >
              ELRASHAD
            </Text>
          )}

          {/* Collapse / Expand Toggle Button */}
          <Flex
            as="button"
            w="28px"
            h="28px"
            align="center"
            justify="center"
            borderRadius="var(--radius-sm)"
            color="var(--text-secondary)"
            cursor="pointer"
            onClick={toggleSidebar}
            title={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            transition="all 0.12s ease"
            _hover={{
              bg: "var(--bg-muted)",
              color: "var(--text)",
            }}
          >
            {isSidebarCollapsed ? (
              <PanelLeftOpen size={16} strokeWidth={2} />
            ) : (
              <PanelLeftClose size={16} strokeWidth={2} />
            )}
          </Flex>
        </Flex>

        <Box px={isSidebarCollapsed ? "8px" : "10px"} pt="14px" flex="1">
          {/* Create Group Button */}
          {isSidebarCollapsed ? (
            <Flex
              as="button"
              w="38px"
              h="38px"
              mx="auto"
              mb="16px"
              align="center"
              justify="center"
              borderRadius="var(--radius)"
              bg="var(--accent)"
              color="#ffffff"
              cursor="pointer"
              title="Create Group"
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
              <Plus size={16} strokeWidth={2.4} />
            </Flex>
          ) : (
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
          )}

          {/* Groups Section Header */}
          {!isSidebarCollapsed && (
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
          )}

          {isLoadingGroups ? (
            <Flex align="center" justify="center" py="20px">
              <Spinner size="sm" color="var(--accent)" />
            </Flex>
          ) : groups.length === 0 ? (
            <Box px={isSidebarCollapsed ? "4px" : "12px"} py="10px" textAlign="center">
              <Text fontSize="12px" color="var(--text-muted)">
                {isSidebarCollapsed ? "—" : "No groups found"}
              </Text>
            </Box>
          ) : (
            <Flex direction="column" gap="4px" align={isSidebarCollapsed ? "center" : "stretch"}>
              {groups.map((group, index) => {
                const active = selectedGroup?.id === group.id;
                const color = GROUP_COLORS[index % GROUP_COLORS.length];

                if (isSidebarCollapsed) {
                  return (
                    <Flex
                      key={group.id}
                      as="button"
                      w="38px"
                      h="38px"
                      align="center"
                      justify="center"
                      borderRadius="var(--radius)"
                      bg={active ? "var(--panel)" : "transparent"}
                      border={active ? "1px solid var(--border-strong)" : "1px solid transparent"}
                      shadow={active ? "var(--shadow-sm)" : "none"}
                      cursor="pointer"
                      title={group.name}
                      transition="all 0.12s ease"
                      onClick={() => setSelectedGroup(group)}
                      _hover={{
                        bg: "var(--bg-muted)",
                        borderColor: "var(--border-strong)",
                      }}
                    >
                      <Box
                        w="10px"
                        h="10px"
                        borderRadius="3px"
                        bg={color}
                        flexShrink={0}
                      />
                    </Flex>
                  );
                }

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

        {/* Footer / Theme & Settings */}
        <Box p={isSidebarCollapsed ? "8px" : "12px"} borderTop="1px solid var(--border)" display="flex" flexDirection="column" gap="6px">
          <ThemeToggle showLabel={!isSidebarCollapsed} size={isSidebarCollapsed ? "sm" : "md"} />
          <Flex
            h="34px"
            px={isSidebarCollapsed ? "0" : "12px"}
            align="center"
            justify={isSidebarCollapsed ? "center" : "flex-start"}
            gap="10px"
            borderRadius="var(--radius)"
            color="var(--text-secondary)"
            fontWeight="500"
            fontSize="12.5px"
            cursor="pointer"
            title="Settings"
            transition="all 0.12s ease"
            _hover={{
              bg: "var(--bg-muted)",
              color: "var(--text)",
            }}
          >
            <Settings size={15} strokeWidth={1.8} />
            {!isSidebarCollapsed && <Text>Settings</Text>}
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
