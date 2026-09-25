-- name: CreateStudent :one
INSERT INTO students (username, group_id, code)
VALUES ($1, $2, $3)
RETURNING *;

-- name: GetStudentsByGroupId :many
SELECT * FROM students WHERE group_id = $1 ORDER BY id ASC;