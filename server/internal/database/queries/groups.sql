-- name: GetAllGroups :many
SELECT * FROM groups;

-- name: CreateGroup :one
INSERT INTO groups (name)
VALUES ($1)
RETURNING *;