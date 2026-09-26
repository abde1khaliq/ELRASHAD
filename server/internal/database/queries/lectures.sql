-- name: GetAllLectures :many
SELECT * FROM lectures WHERE group_id = $1;

-- name: GetLectureById :one
SELECT * FROM lectures WHERE id = $1 LIMIT 1;

-- name: CreateLecture :one
INSERT INTO lectures (group_id, name, quiz_total)
VALUES ($1, $2, $3)
RETURNING *;

-- name: UpdateLectureQuizTotal :one
UPDATE lectures
SET quiz_total = $2, updated_at = now()
WHERE id = $1
RETURNING *;