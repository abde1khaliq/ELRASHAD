# Stage 1: Build binary
FROM golang:alpine AS builder

WORKDIR /app

# Install build dependencies
RUN apk add --no-cache ca-certificates git

# Cache dependencies
COPY go.mod go.sum ./
RUN go mod download

# Copy source code
COPY . .

# Compile statically linked production binary
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /app/server ./cmd/main.go

# Stage 2: Minimal hardened production image
FROM alpine:3.20

RUN apk --no-cache add ca-certificates tzdata

# Create non-root user for security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

# Copy compiled binary and migrations
COPY --from=builder /app/server /app/server
COPY --from=builder /app/internal/database/migrations /app/migrations

USER appuser

EXPOSE 8080

ENV PORT=8080

CMD ["/app/server"]
