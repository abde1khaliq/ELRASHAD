"use client";

import { useState } from "react";
import { Flex, Text, Button, Spinner } from "@chakra-ui/react";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { LogOut, User, Menu } from "lucide-react";
import { useGroup } from "@/context/group-context";

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/attendance": "Attendance",
};

export default function Topbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { selectedGroup, openMobileSidebar } = useGroup();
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
      px={{ base: "12px", sm: "20px" }}
      align="center"
      justify="space-between"
      bg="var(--bg)"
      position="sticky"
      top="0"
      zIndex="20"
    >
      <Flex gap={{ base: "8px", sm: "10px" }} align="center" minW="0">
        {/* Mobile Hamburger Button */}
        <Flex
          display={{ base: "flex", md: "none" }}
          as="button"
          onClick={openMobileSidebar}
          w="32px"
          h="32px"
          align="center"
          justify="center"
          borderRadius="var(--radius-sm)"
          color="var(--text)"
          cursor="pointer"
          title="Open menu"
          _hover={{ bg: "var(--bg-muted)" }}
        >
          <Menu size={19} />
        </Flex>

        <Flex gap={{ base: "6px", sm: "8px" }} align="center" fontSize={{ base: "12.5px", sm: "13px" }} minW="0">
          <Text
            color="var(--text-secondary)"
            fontWeight="500"
            truncate
            maxW={{ base: "120px", sm: "200px" }}
          >
            {selectedGroup?.name || "Groups"}
          </Text>
          <Text color="var(--text-faint)" fontWeight="400">
            /
          </Text>
          <Text fontWeight="600" color="var(--text)" truncate>
            {currentTitle}
          </Text>
        </Flex>
      </Flex>

      <Flex align="center" gap={{ base: "8px", sm: "12px" }} flexShrink={0}>
        {session?.user && (
          <Flex align="center" gap={{ base: "8px", sm: "12px" }}>
            <Flex
              display={{ base: "none", sm: "flex" }}
              align="center"
              gap="6px"
              fontSize="12.5px"
              color="var(--text-secondary)"
            >
              <User size={14} color="var(--text-muted)" />
              <Text fontWeight="500" truncate maxW="180px">
                {session.user.email}
              </Text>
            </Flex>

            <Button
              size="xs"
              disabled={isSigningOut}
              onClick={handleSignOut}
              display="flex"
              alignItems="center"
              gap="5px"
              h="28px"
              px={{ base: "8px", sm: "10px" }}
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
              <Text display={{ base: "none", sm: "inline" }}>
                {isSigningOut ? "Signing out..." : "Sign out"}
              </Text>
            </Button>
          </Flex>
        )}
      </Flex>
    </Flex>
  );
}
