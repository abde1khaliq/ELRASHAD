-- name: GetAllLectures :many
SELECT * FROM lectures WHERE group_id = $1;

-- name: CreateLecture :one
INSERT INTO lectures (group_id, name)
VALUES ($1, $2)
RETURNING *;