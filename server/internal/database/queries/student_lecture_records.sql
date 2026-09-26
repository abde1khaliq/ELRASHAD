-- name: GetStudentLectureRecordsByLectureId :many
SELECT * FROM student_lecture_record WHERE lecture_id = $1;

-- name: GetStudentRecordByLectureAndStudent :one
SELECT * FROM student_lecture_record WHERE lecture_id = $1 AND student_id = $2 LIMIT 1;

-- name: CreateStudentLectureRecord :one
INSERT INTO student_lecture_record (lecture_id, student_id, homework, quiz, attendance)
VALUES ($1, $2, $3, $4, $5)
RETURNING *;

-- name: UpdateStudentLectureRecord :one
UPDATE student_lecture_record
SET homework = $3, quiz = $4, attendance = $5
WHERE lecture_id = $1 AND student_id = $2
RETURNING *;
