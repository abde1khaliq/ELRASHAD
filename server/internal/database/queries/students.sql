-- name: CreateStudent :one
INSERT INTO students (username, group_id, code, phone_number)
VALUES ($1, $2, $3, $4)
RETURNING *;

-- name: GetStudentsByGroupId :many
SELECT * FROM students WHERE group_id = $1 ORDER BY id ASC;