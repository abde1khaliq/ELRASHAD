-- name: CreateStudent :one
INSERT INTO students (username)
VALUES ($1)
RETURNING *;

-- name: GetStudentsByGroupId :many
SELECT * FROM students WHERE group_id = $1;