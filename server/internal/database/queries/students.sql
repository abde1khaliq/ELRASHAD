-- name: CreateStudent :one
INSERT INTO students (username, group_id, code, phone_number, parent_phone_1, parent_phone_2)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING *;

-- name: GetStudentsByGroupId :many
SELECT * FROM students WHERE group_id = $1 ORDER BY id ASC;

-- name: GetStudentById :one
SELECT * FROM students WHERE id = $1;

-- name: UpdateStudent :one
UPDATE students
SET username = $2,
    code = $3,
    phone_number = $4,
    parent_phone_1 = $5,
    parent_phone_2 = $6,
    updated_at = now()
WHERE id = $1
RETURNING *;