"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Box, Button, Flex, Heading, Input, Spinner, Text } from "@chakra-ui/react";
import Link from "next/link";
import { UserPlus } from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export default function RegisterPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/users/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim(),
          password,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || "Failed to create account. Please try again.");
        setLoading(false);
        return;
      }

      // Auto sign-in after successful registration
      const loginRes = await signIn("credentials", {
        email: email.trim(),
        password,
        redirect: false,
      });

      if (loginRes?.error) {
        // Fallback to login page if auto-login fails
        router.push("/login?registered=true");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch {
      setError("Unable to connect to registration server. Please try again.");
      setLoading(false);
    }
  };

  return (
    <Box>
      {/* Header */}
      <Flex direction="column" align="center" textAlign="center" mb="28px">
        <Flex
          w="40px"
          h="40px"
          borderRadius="var(--radius-md)"
          bg="var(--accent-soft)"
          color="var(--accent)"
          align="center"
          justify="center"
          mb="14px"
        >
          <UserPlus size={20} />
        </Flex>
        <Heading
          as="h1"
          fontSize="20px"
          fontWeight="700"
          letterSpacing="-0.02em"
          color="var(--text)"
        >
          Create an account
        </Heading>
        <Text fontSize="13px" color="var(--text-muted)" mt="4px">
          Register to access ELRASHAD dashboard
        </Text>
      </Flex>

      {/* Error Message */}
      {error && (
        <Box
          bg="var(--bad-soft)"
          color="var(--bad-text)"
          p="10px 14px"
          borderRadius="var(--radius)"
          fontSize="12.5px"
          mb="20px"
          border="1px solid var(--bad)"
        >
          {error}
        </Box>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <Flex direction="column" gap="14px">
          <Box>
            <Text
              as="label"
              fontSize="12.5px"
              fontWeight="600"
              color="var(--text)"
              mb="6px"
              display="block"
            >
              Username
            </Text>
            <Input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Your username"
              required
              h="38px"
              fontSize="13.5px"
              bg="var(--bg)"
              border="1px solid var(--border-strong)"
              borderRadius="var(--radius)"
              _focus={{
                borderColor: "var(--accent)",
                outline: "none",
              }}
            />
          </Box>

          <Box>
            <Text
              as="label"
              fontSize="12.5px"
              fontWeight="600"
              color="var(--text)"
              mb="6px"
              display="block"
            >
              Email address
            </Text>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              h="38px"
              fontSize="13.5px"
              bg="var(--bg)"
              border="1px solid var(--border-strong)"
              borderRadius="var(--radius)"
              _focus={{
                borderColor: "var(--accent)",
                outline: "none",
              }}
            />
          </Box>

          <Box>
            <Text
              as="label"
              fontSize="12.5px"
              fontWeight="600"
              color="var(--text)"
              mb="6px"
              display="block"
            >
              Password (min. 8 characters)
            </Text>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={8}
              h="38px"
              fontSize="13.5px"
              bg="var(--bg)"
              border="1px solid var(--border-strong)"
              borderRadius="var(--radius)"
              _focus={{
                borderColor: "var(--accent)",
                outline: "none",
              }}
            />
          </Box>

          <Box>
            <Text
              as="label"
              fontSize="12.5px"
              fontWeight="600"
              color="var(--text)"
              mb="6px"
              display="block"
            >
              Confirm password
            </Text>
            <Input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={8}
              h="38px"
              fontSize="13.5px"
              bg="var(--bg)"
              border="1px solid var(--border-strong)"
              borderRadius="var(--radius)"
              _focus={{
                borderColor: "var(--accent)",
                outline: "none",
              }}
            />
          </Box>

          <Button
            type="submit"
            disabled={loading}
            bg="var(--accent)"
            color="white"
            h="38px"
            fontSize="13.5px"
            fontWeight="600"
            borderRadius="var(--radius)"
            mt="8px"
            cursor={loading ? "not-allowed" : "pointer"}
            opacity={loading ? 0.85 : 1}
            transition="all 0.15s ease"
            _hover={{
              bg: "var(--accent-hover)",
            }}
          >
            {loading ? (
              <Flex align="center" justify="center" gap="8px">
                <Spinner size="xs" color="white" borderWidth="2px" animationDuration="0.65s" />
                <Text>Creating account...</Text>
              </Flex>
            ) : (
              "Create account"
            )}
          </Button>
        </Flex>
      </form>

      {/* Footer link */}
      <Text
        fontSize="12.5px"
        color="var(--text-muted)"
        mt="24px"
        textAlign="center"
      >
        Already have an account?{" "}
        <Link
          href="/login"
          style={{
            color: "var(--accent)",
            fontWeight: 600,
            textDecoration: "none",
          }}
        >
          Sign in
        </Link>
      </Text>
    </Box>
  );
}
