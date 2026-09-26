"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Button,
  Flex,
  Heading,
  Input,
  Spinner,
  Text,
} from "@chakra-ui/react";
import { KeyRound, ArrowLeft, CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";

function ForgotPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tokenParam = searchParams.get("token") || "";

  const [step, setStep] = useState<"request" | "reset">(
    tokenParam ? "reset" : "request"
  );
  const [email, setEmail] = useState("");
  const [token, setToken] = useState(tokenParam);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isResetComplete, setIsResetComplete] = useState(false);

  // Step 1: Request Password Reset
  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");
    setLoading(true);

    try {
      const res = await fetch("/api/proxy/api/users/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to process request");
        setLoading(false);
        return;
      }

      if (data.resetToken) {
        setToken(data.resetToken);
        setSuccessMessage("Reset token generated! Enter your new password below.");
        setStep("reset");
      } else {
        setSuccessMessage(
          data.message || "If the email is registered, instructions have been generated."
        );
        setStep("reset");
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Set New Password with Token
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!token.trim()) {
      setError("Reset token is required.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/proxy/api/users/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token: token.trim(),
          password: newPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to reset password. Token may be expired.");
        setLoading(false);
        return;
      }

      setIsResetComplete(true);
      setSuccessMessage("Password reset successfully! Redirecting to login...");
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      {/* Brand & Icon */}
      <Flex direction="column" align="center" textAlign="center" mb="24px">
        <Flex
          w="44px"
          h="44px"
          borderRadius="var(--radius-md)"
          bg={isResetComplete ? "var(--ok-soft)" : "var(--accent-soft)"}
          color={isResetComplete ? "var(--ok)" : "var(--accent)"}
          align="center"
          justify="center"
          mb="14px"
          transition="all 0.3s ease"
        >
          {isResetComplete ? (
            <CheckCircle2 size={22} />
          ) : step === "reset" ? (
            <ShieldCheck size={22} />
          ) : (
            <KeyRound size={22} />
          )}
        </Flex>

        <Heading
          as="h1"
          fontSize="20px"
          fontWeight="700"
          letterSpacing="-0.02em"
          color="var(--text)"
        >
          {isResetComplete
            ? "Password Updated"
            : step === "reset"
            ? "Set New Password"
            : "Reset Password"}
        </Heading>

        <Text fontSize="13px" color="var(--text-muted)" mt="4px">
          {isResetComplete
            ? "Your account password has been updated securely."
            : step === "reset"
            ? "Enter your reset token and chosen new password."
            : "Enter your account email to generate a reset token."}
        </Text>
      </Flex>

      {/* Success Notification */}
      {successMessage && (
        <Box
          bg="var(--ok-soft)"
          color="var(--ok-text)"
          p="10px 14px"
          borderRadius="var(--radius)"
          fontSize="12.5px"
          mb="18px"
          border="1px solid var(--ok)"
        >
          {successMessage}
        </Box>
      )}

      {/* Error Notification */}
      {error && (
        <Box
          bg="var(--bad-soft)"
          color="var(--bad-text)"
          p="10px 14px"
          borderRadius="var(--radius)"
          fontSize="12.5px"
          mb="18px"
          border="1px solid var(--bad)"
        >
          {error}
        </Box>
      )}

      {/* Form Content */}
      {isResetComplete ? (
        <Flex direction="column" gap="14px" mt="8px">
          <Button
            onClick={() => router.push("/login")}
            bg="var(--accent)"
            color="white"
            h="38px"
            fontSize="13.5px"
            fontWeight="600"
            borderRadius="var(--radius)"
            _hover={{
              bg: "var(--accent-hover)",
            }}
          >
            Go to Sign In
          </Button>
        </Flex>
      ) : step === "request" ? (
        <form onSubmit={handleRequestReset}>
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
                Registered Email Address
              </Text>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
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

            <Button
              type="submit"
              disabled={loading}
              bg="var(--accent)"
              color="white"
              h="38px"
              fontSize="13.5px"
              fontWeight="600"
              borderRadius="var(--radius)"
              mt="4px"
              cursor={loading ? "not-allowed" : "pointer"}
              opacity={loading ? 0.85 : 1}
              transition="all 0.15s ease"
              _hover={{
                bg: "var(--accent-hover)",
              }}
            >
              {loading ? (
                <Flex align="center" justify="center" gap="8px">
                  <Spinner size="xs" color="white" borderWidth="2px" />
                  <Text>Generating reset token...</Text>
                </Flex>
              ) : (
                "Continue to Reset"
              )}
            </Button>
          </Flex>
        </form>
      ) : (
        <form onSubmit={handleResetPassword}>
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
                Reset Token
              </Text>
              <Input
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste reset token here"
                required
                h="38px"
                fontSize="12.5px"
                fontFamily="var(--font-mono)"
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
                New Password
              </Text>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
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
                Confirm New Password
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
              mt="6px"
              cursor={loading ? "not-allowed" : "pointer"}
              opacity={loading ? 0.85 : 1}
              transition="all 0.15s ease"
              _hover={{
                bg: "var(--accent-hover)",
              }}
            >
              {loading ? (
                <Flex align="center" justify="center" gap="8px">
                  <Spinner size="xs" color="white" borderWidth="2px" />
                  <Text>Updating password...</Text>
                </Flex>
              ) : (
                <Flex align="center" gap="7px">
                  <Lock size={15} />
                  <Text>Reset Password</Text>
                </Flex>
              )}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              fontSize="12px"
              color="var(--text-secondary)"
              onClick={() => {
                setError("");
                setSuccessMessage("");
                setStep("request");
              }}
              _hover={{
                color: "var(--text)",
                bg: "var(--bg-muted)",
              }}
            >
              Didn&apos;t receive a token? Request again
            </Button>
          </Flex>
        </form>
      )}

      {/* Footer Return Link */}
      <Flex justify="center" align="center" mt="22px">
        <Link
          href="/login"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            fontSize: "12.5px",
            color: "var(--text-secondary)",
            fontWeight: 500,
            textDecoration: "none",
            transition: "color 0.15s ease",
          }}
        >
          <ArrowLeft size={14} />
          <span>Back to sign in</span>
        </Link>
      </Flex>
    </Box>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense
      fallback={
        <Flex justify="center" align="center" py="40px">
          <Spinner size="lg" color="var(--accent)" borderWidth="3px" />
        </Flex>
      }
    >
      <ForgotPasswordForm />
    </Suspense>
  );
}
