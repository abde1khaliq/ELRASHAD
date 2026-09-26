"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Box, Button, Flex, Heading, Input, Spinner, Text } from "@chakra-ui/react";
import { LogIn } from "lucide-react";
import Link from "next/link";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawUrl = searchParams.get("callbackUrl");
  const callbackUrl =
    rawUrl && rawUrl.startsWith("/") && !rawUrl.startsWith("//")
      ? rawUrl
      : "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid email or password. Please try again.");
        setLoading(false);
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <Box>
      {/* Brand & Title */}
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
          <LogIn size={20} />
        </Flex>
        <Heading
          as="h1"
          fontSize="20px"
          fontWeight="700"
          letterSpacing="-0.02em"
          color="var(--text)"
        >
          Sign in to ELRASHAD
        </Heading>
        <Text fontSize="13px" color="var(--text-muted)" mt="4px">
          Enter your credentials to access the dashboard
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
        <Flex direction="column" gap="16px">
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
            <Flex justify="space-between" align="center" mb="6px">
              <Text
                as="label"
                fontSize="12.5px"
                fontWeight="600"
                color="var(--text)"
                display="block"
              >
                Password
              </Text>
              <Link
                href="/forgot-password"
                style={{
                  fontSize: "12px",
                  color: "var(--accent)",
                  fontWeight: 500,
                  textDecoration: "none",
                }}
              >
                Forgot password?
              </Link>
            </Flex>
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
                <Text>Signing in...</Text>
              </Flex>
            ) : (
              "Sign in"
            )}
          </Button>
        </Flex>
      </form>
    </Box>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <Flex justify="center" align="center" py="40px">
          <Spinner size="lg" color="var(--accent)" borderWidth="3px" />
        </Flex>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
