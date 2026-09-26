"use client";

import { useState } from "react";
import { Box, Flex, Text, Button, Spinner, Input } from "@chakra-ui/react";
import { X, UserPlus, Phone, Hash, User } from "lucide-react";
import { clientProxy } from "@/lib/client-proxy";
import { Student } from "@/types/student";
import { Group } from "@/types/group";

interface AddStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  group: Group;
  onStudentAdded: (student: Student) => void;
}

export default function AddStudentModal({
  isOpen,
  onClose,
  group,
  onStudentAdded,
}: AddStudentModalProps) {
  const [username, setUsername] = useState("");
  const [code, setCode] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [parentPhone1, setParentPhone1] = useState("");
  const [parentPhone2, setParentPhone2] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const resetForm = () => {
    setUsername("");
    setCode("");
    setPhoneNumber("");
    setParentPhone1("");
    setParentPhone2("");
    setError(null);
  };

  const handleClose = () => {
    if (isSubmitting) return;
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUsername = username.trim();
    if (!trimmedUsername) {
      setError("Student name is required");
      return;
    }

    let parsedCode: number | undefined = undefined;
    if (code.trim() !== "") {
      const num = parseInt(code.trim(), 10);
      if (isNaN(num)) {
        setError("Code must be a valid number");
        return;
      }
      parsedCode = num;
    }

    setIsSubmitting(true);
    setError(null);

    const res = await clientProxy<Student>(`/api/groups/${group.id}/students`, {
      method: "POST",
      body: JSON.stringify({
        username: trimmedUsername,
        group_id: group.id,
        code: parsedCode,
        phone_number: phoneNumber.trim() || undefined,
        parent_phone_1: parentPhone1.trim() || undefined,
        parent_phone_2: parentPhone2.trim() || undefined,
      }),
    });

    if (res.data) {
      onStudentAdded(res.data);
      resetForm();
      setIsSubmitting(false);
      onClose();
    } else {
      setError(res.error || "Failed to add student");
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
        if (e.target === e.currentTarget && !isSubmitting) handleClose();
      }}
    >
      <Box
        w="100%"
        maxW="460px"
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
              <UserPlus size={16} />
            </Box>
            <Box>
              <Text fontWeight="600" fontSize="14px" color="var(--text)" lineHeight="1.2">
                Add Student
              </Text>
              <Text fontSize="11px" color="var(--text-muted)">
                to {group.name}
              </Text>
            </Box>
          </Flex>
          <Flex
            as="button"
            w="28px"
            h="28px"
            align="center"
            justify="center"
            borderRadius="var(--radius)"
            color="var(--text-muted)"
            cursor={isSubmitting ? "not-allowed" : "pointer"}
            onClick={handleClose}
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

          {/* Student Name */}
          <Box mb="12px">
            <Flex align="center" gap="5px" mb="5px">
              <User size={13} color="var(--text-muted)" />
              <Text
                as="label"
                fontSize="12px"
                fontWeight="600"
                color="var(--text-secondary)"
              >
                Student Name <Text as="span" color="var(--bad)">*</Text>
              </Text>
            </Flex>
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
              placeholder="e.g. Ahmed Abdelkhaliq"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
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

          {/* Student Code & Phone Number in 2 columns */}
          <Flex gap="12px" mb="12px">
            <Box flex="1">
              <Flex justify="space-between" align="center" mb="5px">
                <Flex align="center" gap="5px">
                  <Hash size={13} color="var(--text-muted)" />
                  <Text
                    as="label"
                    fontSize="12px"
                    fontWeight="600"
                    color="var(--text-secondary)"
                  >
                    Code
                  </Text>
                </Flex>
                <Text fontSize="10.5px" color="var(--text-muted)">
                  Optional
                </Text>
              </Flex>
              <Input
                type="number"
                w="100%"
                h="36px"
                px="12px"
                borderRadius="var(--radius)"
                borderColor="var(--border-strong)"
                bg="var(--bg)"
                fontSize="13px"
                color="var(--text)"
                placeholder="e.g. 1042"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (error) setError(null);
                }}
                _focus={{
                  outline: "none",
                  borderColor: "var(--accent)",
                  boxShadow: "0 0 0 1px var(--accent)",
                }}
              />
            </Box>

            <Box flex="1.2">
              <Flex justify="space-between" align="center" mb="5px">
                <Flex align="center" gap="5px">
                  <Phone size={13} color="var(--text-muted)" />
                  <Text
                    as="label"
                    fontSize="12px"
                    fontWeight="600"
                    color="var(--text-secondary)"
                  >
                    Phone
                  </Text>
                </Flex>
                <Text fontSize="10.5px" color="var(--text-muted)">
                  Optional
                </Text>
              </Flex>
              <Input
                type="tel"
                w="100%"
                h="36px"
                px="12px"
                borderRadius="var(--radius)"
                borderColor="var(--border-strong)"
                bg="var(--bg)"
                fontSize="13px"
                color="var(--text)"
                placeholder="e.g. 01021901638"
                value={phoneNumber}
                onChange={(e) => {
                  setPhoneNumber(e.target.value);
                  if (error) setError(null);
                }}
                _focus={{
                  outline: "none",
                  borderColor: "var(--accent)",
                  boxShadow: "0 0 0 1px var(--accent)",
                }}
              />
            </Box>
          </Flex>

          {/* Parent Phone 1 & Parent Phone 2 in 2 columns */}
          <Flex gap="12px" mb="18px">
            <Box flex="1">
              <Flex justify="space-between" align="center" mb="5px">
                <Text
                  as="label"
                  fontSize="12px"
                  fontWeight="600"
                  color="var(--text-secondary)"
                >
                  Parent Phone 1
                </Text>
                <Text fontSize="10.5px" color="var(--text-muted)">
                  Optional
                </Text>
              </Flex>
              <Input
                type="tel"
                w="100%"
                h="36px"
                px="12px"
                borderRadius="var(--radius)"
                borderColor="var(--border-strong)"
                bg="var(--bg)"
                fontSize="13px"
                color="var(--text)"
                placeholder="e.g. 01011111111"
                value={parentPhone1}
                onChange={(e) => {
                  setParentPhone1(e.target.value);
                  if (error) setError(null);
                }}
                _focus={{
                  outline: "none",
                  borderColor: "var(--accent)",
                  boxShadow: "0 0 0 1px var(--accent)",
                }}
              />
            </Box>

            <Box flex="1">
              <Flex justify="space-between" align="center" mb="5px">
                <Text
                  as="label"
                  fontSize="12px"
                  fontWeight="600"
                  color="var(--text-secondary)"
                >
                  Parent Phone 2
                </Text>
                <Text fontSize="10.5px" color="var(--text-muted)">
                  Optional
                </Text>
              </Flex>
              <Input
                type="tel"
                w="100%"
                h="36px"
                px="12px"
                borderRadius="var(--radius)"
                borderColor="var(--border-strong)"
                bg="var(--bg)"
                fontSize="13px"
                color="var(--text)"
                placeholder="e.g. 01022222222"
                value={parentPhone2}
                onChange={(e) => {
                  setParentPhone2(e.target.value);
                  if (error) setError(null);
                }}
                _focus={{
                  outline: "none",
                  borderColor: "var(--accent)",
                  boxShadow: "0 0 0 1px var(--accent)",
                }}
              />
            </Box>
          </Flex>

          {/* Modal Footer */}
          <Flex justify="flex-end" gap="10px" pt="6px">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSubmitting}
              onClick={handleClose}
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
                  <Text>Adding...</Text>
                </Flex>
              ) : (
                "Add Student"
              )}
            </Button>
          </Flex>
        </Box>
      </Box>
    </Box>
  );
}
