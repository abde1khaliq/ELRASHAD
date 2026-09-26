"use client";

import { useState } from "react";
import { Flex, Text, Button, Spinner } from "@chakra-ui/react";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { LogOut, User, PanelLeft } from "lucide-react";
import { useGroup } from "@/context/group-context";
import ThemeToggle from "@/components/shared/ThemeToggle";

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/attendance": "Attendance",
};

export default function Topbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { selectedGroup, toggleSidebar } = useGroup();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const currentTitle = pageTitles[pathname] || "Dashboard";

  const handleSignOut = async () => {
    setIsSigningOut(true);
    await signOut({ callbackUrl: "/login" });
  };

  return (
    <Flex
      as="header"
      h="var(--topbar-h)"
      borderBottom="1px solid var(--border)"
      px="20px"
      align="center"
      justify="space-between"
      bg="var(--bg)"
      position="sticky"
      top="0"
      zIndex="20"
    >
      <Flex gap="10px" align="center">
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
          title="Toggle sidebar"
          transition="all 0.12s ease"
          _hover={{
            bg: "var(--bg-muted)",
            color: "var(--text)",
          }}
        >
          <PanelLeft size={16} strokeWidth={1.8} />
        </Flex>

        <Flex gap="8px" align="center" fontSize="13px">
          <Text color="var(--text-secondary)" fontWeight="500">
            {selectedGroup?.name || "Groups"}
          </Text>
          <Text color="var(--text-faint)" fontWeight="400">
            /
          </Text>
          <Text fontWeight="600" color="var(--text)">
            {currentTitle}
          </Text>
        </Flex>
      </Flex>

      <Flex align="center" gap="12px">
        <ThemeToggle size="sm" />

        {session?.user && (
          <Flex align="center" gap="12px">
            <Flex align="center" gap="6px" fontSize="12.5px" color="var(--text-secondary)">
              <User size={14} color="var(--text-muted)" />
              <Text fontWeight="500">{session.user.email}</Text>
            </Flex>

            <Button
              size="xs"
              disabled={isSigningOut}
              onClick={handleSignOut}
              display="flex"
              alignItems="center"
              gap="5px"
              h="28px"
              px="10px"
              fontSize="12px"
              fontWeight="500"
              borderRadius="var(--radius)"
              bg="var(--bg-muted)"
              color="var(--text-secondary)"
              border="1px solid var(--border)"
              cursor={isSigningOut ? "not-allowed" : "pointer"}
              opacity={isSigningOut ? 0.75 : 1}
              _hover={{
                bg: isSigningOut ? "var(--bg-muted)" : "var(--bad-soft)",
                color: isSigningOut ? "var(--text-secondary)" : "var(--bad)",
                borderColor: isSigningOut ? "var(--border)" : "var(--bad)",
              }}
            >
              {isSigningOut ? (
                <Spinner size="xs" color="currentColor" borderWidth="2px" />
              ) : (
                <LogOut size={13} />
              )}
              <Text>{isSigningOut ? "Signing out..." : "Sign out"}</Text>
            </Button>
          </Flex>
        )}
      </Flex>
    </Flex>
  );
}
