ALTER TABLE student_lecture_record DROP CONSTRAINT IF EXISTS unique_lecture_student;

DROP INDEX IF EXISTS idx_students_group_id;
DROP INDEX IF EXISTS idx_lectures_group_id;
DROP INDEX IF EXISTS idx_records_lecture_id;
DROP INDEX IF EXISTS idx_records_student_id;
