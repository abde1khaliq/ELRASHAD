"use client";

import { useState } from "react";
import { Box, Flex, Text, Button, Spinner, Input } from "@chakra-ui/react";
import { X, Users } from "lucide-react";
import { clientProxy } from "@/lib/client-proxy";
import { Group } from "@/types/group";
import { useGroup } from "@/context/group-context";

interface CreateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreateGroupModal({
  isOpen,
  onClose,
}: CreateGroupModalProps) {
  const { setGroups, setSelectedGroup } = useGroup();
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Group name is required");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const res = await clientProxy<Group>("/api/groups", {
      method: "POST",
      body: JSON.stringify({ name: trimmedName }),
    });

    if (res.data) {
      const newGroup = res.data;
      setGroups((prev) => [...prev, newGroup]);
      setSelectedGroup(newGroup);
      setName("");
      setIsSubmitting(false);
      onClose();
    } else {
      setError(res.error || "Failed to create group");
      setIsSubmitting(false);
    }
  };

  return (
    <Box
      position="fixed"
      inset="0"
      zIndex="50"
      display="flex"
      alignItems="center"
      justifyContent="center"
      bg="rgba(0, 0, 0, 0.45)"
      backdropFilter="blur(3px)"
      p="16px"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <Box
        w="100%"
        maxW="420px"
        bg="var(--panel)"
        borderRadius="var(--radius-lg)"
        border="1px solid var(--border)"
        shadow="var(--shadow-lg)"
        overflow="hidden"
      >
        {/* Modal Header */}
        <Flex
          h="52px"
          px="18px"
          align="center"
          justify="space-between"
          borderBottom="1px solid var(--border)"
          bg="var(--bg-subtle)"
        >
          <Flex align="center" gap="8px">
            <Box
              p="6px"
              borderRadius="var(--radius)"
              bg="var(--accent-soft)"
              color="var(--accent-text)"
            >
              <Users size={16} />
            </Box>
            <Text fontWeight="600" fontSize="14px" color="var(--text)">
              Create New Group
            </Text>
          </Flex>
          <Flex
            as="button"
            type="button"
            w="28px"
            h="28px"
            align="center"
            justify="center"
            borderRadius="var(--radius)"
            color="var(--text-muted)"
            cursor={isSubmitting ? "not-allowed" : "pointer"}
            onClick={isSubmitting ? undefined : onClose}
            _hover={{
              bg: "var(--bg-muted)",
              color: "var(--text)",
            }}
          >
            <X size={16} />
          </Flex>
        </Flex>

        {/* Modal Body / Form */}
        <Box as="form" onSubmit={handleSubmit} p="18px">
          {error && (
            <Box
              mb="14px"
              p="10px 12px"
              borderRadius="var(--radius)"
              bg="var(--bad-soft)"
              border="1px solid var(--bad)"
              color="var(--bad-text)"
              fontSize="12.5px"
            >
              {error}
            </Box>
          )}

          <Box mb="18px">
            <Text
              as="label"
              display="block"
              fontSize="12px"
              fontWeight="600"
              color="var(--text-secondary)"
              mb="6px"
            >
              Group Name
            </Text>
            <Input
              type="text"
              w="100%"
              h="36px"
              px="12px"
              borderRadius="var(--radius)"
              borderColor="var(--border-strong)"
              bg="var(--bg)"
              fontSize="13px"
              color="var(--text)"
              placeholder="e.g. Tuesday Group, Section A"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              autoFocus
              _focus={{
                outline: "none",
                borderColor: "var(--accent)",
                boxShadow: "0 0 0 1px var(--accent)",
              }}
            />
          </Box>

          {/* Modal Footer */}
          <Flex justify="flex-end" gap="10px" pt="6px">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSubmitting}
              onClick={onClose}
              h="32px"
              px="14px"
              fontSize="12.5px"
              fontWeight="500"
              borderRadius="var(--radius)"
              borderColor="var(--border-strong)"
              color="var(--text-secondary)"
              _hover={{
                bg: "var(--bg-muted)",
                color: "var(--text)",
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting}
              h="32px"
              px="16px"
              fontSize="12.5px"
              fontWeight="600"
              borderRadius="var(--radius)"
              bg="var(--accent)"
              color="#ffffff"
              _hover={{
                bg: "var(--accent-hover)",
              }}
            >
              {isSubmitting ? (
                <Flex align="center" gap="6px">
                  <Spinner size="xs" color="currentColor" borderWidth="2px" />
                  <Text>Creating...</Text>
                </Flex>
              ) : (
                "Create Group"
              )}
            </Button>
          </Flex>
        </Box>
      </Box>
    </Box>
  );
}
