ALTER TABLE student_lecture_record 
  ADD CONSTRAINT unique_lecture_student UNIQUE (lecture_id, student_id);

CREATE INDEX IF NOT EXISTS idx_students_group_id ON students(group_id);
CREATE INDEX IF NOT EXISTS idx_lectures_group_id ON lectures(group_id);
CREATE INDEX IF NOT EXISTS idx_records_lecture_id ON student_lecture_record(lecture_id);
CREATE INDEX IF NOT EXISTS idx_records_student_id ON student_lecture_record(student_id);
