"use client";

import { Flex, Text, Button } from "@chakra-ui/react";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { LogOut, User } from "lucide-react";

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/attendance": "Attendance",
};

export default function Topbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const currentTitle = pageTitles[pathname] || "Dashboard";

  return (
    <Flex
      as="header"
      h="var(--topbar-h)"
      borderBottom="1px solid var(--border)"
      px="24px"
      align="center"
      justify="space-between"
      bg="var(--bg)"
      position="sticky"
      top="0"
      zIndex="20"
    >
      <Flex gap="8px" align="center" fontSize="13px">
        <Text color="var(--text-secondary)" fontWeight="500">
          Tuesday Group
        </Text>
        <Text color="var(--text-faint)" fontWeight="400">
          /
        </Text>
        <Text fontWeight="600" color="var(--text)">
          {currentTitle}
        </Text>
      </Flex>

      {session?.user && (
        <Flex align="center" gap="14px">
          <Flex align="center" gap="6px" fontSize="12.5px" color="var(--text-secondary)">
            <User size={14} color="var(--text-muted)" />
            <Text fontWeight="500">{session.user.email}</Text>
          </Flex>

          <Button
            size="xs"
            onClick={() => signOut({ callbackUrl: "/login" })}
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
            cursor="pointer"
            _hover={{
              bg: "var(--bad-soft)",
              color: "var(--bad)",
              borderColor: "var(--bad)",
            }}
          >
            <LogOut size={13} />
            Sign out
          </Button>
        </Flex>
      )}
    </Flex>
  );
}
