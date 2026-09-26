-- name: GetAllLectures :many
SELECT * FROM lectures WHERE group_id = $1;