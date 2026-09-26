package tests

import (
	"context"

	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
)

type MockQuerier struct {
	CreateGroupFunc                         func(ctx context.Context, name string) (sqlc.Group, error)
	CreateLectureFunc                       func(ctx context.Context, arg sqlc.CreateLectureParams) (sqlc.Lecture, error)
	CreateStudentFunc                       func(ctx context.Context, arg sqlc.CreateStudentParams) (sqlc.Student, error)
	CreateStudentLectureRecordFunc          func(ctx context.Context, arg sqlc.CreateStudentLectureRecordParams) (sqlc.StudentLectureRecord, error)
	CreateUserFunc                          func(ctx context.Context, arg sqlc.CreateUserParams) (sqlc.User, error)
	GetAllGroupsFunc                        func(ctx context.Context) ([]sqlc.Group, error)
	GetAllLecturesFunc                      func(ctx context.Context, groupID int32) ([]sqlc.Lecture, error)
	GetLectureByIdFunc                      func(ctx context.Context, id int32) (sqlc.Lecture, error)
	GetStudentByIdFunc                      func(ctx context.Context, id int32) (sqlc.Student, error)
	GetStudentLectureRecordsByLectureIdFunc func(ctx context.Context, lectureID int32) ([]sqlc.StudentLectureRecord, error)
	GetStudentRecordByLectureAndStudentFunc func(ctx context.Context, arg sqlc.GetStudentRecordByLectureAndStudentParams) (sqlc.StudentLectureRecord, error)
	GetStudentsByGroupIdFunc                func(ctx context.Context, groupID int32) ([]sqlc.Student, error)
	GetUserByEmailFunc                      func(ctx context.Context, email string) (sqlc.User, error)
	UpdateLectureQuizTotalFunc              func(ctx context.Context, arg sqlc.UpdateLectureQuizTotalParams) (sqlc.Lecture, error)
	UpdateStudentFunc                       func(ctx context.Context, arg sqlc.UpdateStudentParams) (sqlc.Student, error)
	UpdateStudentLectureRecordFunc          func(ctx context.Context, arg sqlc.UpdateStudentLectureRecordParams) (sqlc.StudentLectureRecord, error)
	UpdateUserPasswordFunc                  func(ctx context.Context, arg sqlc.UpdateUserPasswordParams) (sqlc.User, error)
}

func (m *MockQuerier) CreateGroup(ctx context.Context, name string) (sqlc.Group, error) {
	if m.CreateGroupFunc != nil {
		return m.CreateGroupFunc(ctx, name)
	}
	return sqlc.Group{}, nil
}

func (m *MockQuerier) CreateLecture(ctx context.Context, arg sqlc.CreateLectureParams) (sqlc.Lecture, error) {
	if m.CreateLectureFunc != nil {
		return m.CreateLectureFunc(ctx, arg)
	}
	return sqlc.Lecture{}, nil
}

func (m *MockQuerier) CreateStudent(ctx context.Context, arg sqlc.CreateStudentParams) (sqlc.Student, error) {
	if m.CreateStudentFunc != nil {
		return m.CreateStudentFunc(ctx, arg)
	}
	return sqlc.Student{}, nil
}

func (m *MockQuerier) CreateStudentLectureRecord(ctx context.Context, arg sqlc.CreateStudentLectureRecordParams) (sqlc.StudentLectureRecord, error) {
	if m.CreateStudentLectureRecordFunc != nil {
		return m.CreateStudentLectureRecordFunc(ctx, arg)
	}
	return sqlc.StudentLectureRecord{}, nil
}

func (m *MockQuerier) CreateUser(ctx context.Context, arg sqlc.CreateUserParams) (sqlc.User, error) {
	if m.CreateUserFunc != nil {
		return m.CreateUserFunc(ctx, arg)
	}
	return sqlc.User{}, nil
}

func (m *MockQuerier) GetAllGroups(ctx context.Context) ([]sqlc.Group, error) {
	if m.GetAllGroupsFunc != nil {
		return m.GetAllGroupsFunc(ctx)
	}
	return nil, nil
}

func (m *MockQuerier) GetAllLectures(ctx context.Context, groupID int32) ([]sqlc.Lecture, error) {
	if m.GetAllLecturesFunc != nil {
		return m.GetAllLecturesFunc(ctx, groupID)
	}
	return nil, nil
}

func (m *MockQuerier) GetLectureById(ctx context.Context, id int32) (sqlc.Lecture, error) {
	if m.GetLectureByIdFunc != nil {
		return m.GetLectureByIdFunc(ctx, id)
	}
	return sqlc.Lecture{}, nil
}

func (m *MockQuerier) GetStudentById(ctx context.Context, id int32) (sqlc.Student, error) {
	if m.GetStudentByIdFunc != nil {
		return m.GetStudentByIdFunc(ctx, id)
	}
	return sqlc.Student{}, nil
}

func (m *MockQuerier) GetStudentLectureRecordsByLectureId(ctx context.Context, lectureID int32) ([]sqlc.StudentLectureRecord, error) {
	if m.GetStudentLectureRecordsByLectureIdFunc != nil {
		return m.GetStudentLectureRecordsByLectureIdFunc(ctx, lectureID)
	}
	return nil, nil
}

func (m *MockQuerier) GetStudentRecordByLectureAndStudent(ctx context.Context, arg sqlc.GetStudentRecordByLectureAndStudentParams) (sqlc.StudentLectureRecord, error) {
	if m.GetStudentRecordByLectureAndStudentFunc != nil {
		return m.GetStudentRecordByLectureAndStudentFunc(ctx, arg)
	}
	return sqlc.StudentLectureRecord{}, nil
}

func (m *MockQuerier) GetStudentsByGroupId(ctx context.Context, groupID int32) ([]sqlc.Student, error) {
	if m.GetStudentsByGroupIdFunc != nil {
		return m.GetStudentsByGroupIdFunc(ctx, groupID)
	}
	return nil, nil
}

func (m *MockQuerier) GetUserByEmail(ctx context.Context, email string) (sqlc.User, error) {
	if m.GetUserByEmailFunc != nil {
		return m.GetUserByEmailFunc(ctx, email)
	}
	return sqlc.User{}, nil
}

func (m *MockQuerier) UpdateLectureQuizTotal(ctx context.Context, arg sqlc.UpdateLectureQuizTotalParams) (sqlc.Lecture, error) {
	if m.UpdateLectureQuizTotalFunc != nil {
		return m.UpdateLectureQuizTotalFunc(ctx, arg)
	}
	return sqlc.Lecture{}, nil
}

func (m *MockQuerier) UpdateStudent(ctx context.Context, arg sqlc.UpdateStudentParams) (sqlc.Student, error) {
	if m.UpdateStudentFunc != nil {
		return m.UpdateStudentFunc(ctx, arg)
	}
	return sqlc.Student{}, nil
}

func (m *MockQuerier) UpdateStudentLectureRecord(ctx context.Context, arg sqlc.UpdateStudentLectureRecordParams) (sqlc.StudentLectureRecord, error) {
	if m.UpdateStudentLectureRecordFunc != nil {
		return m.UpdateStudentLectureRecordFunc(ctx, arg)
	}
	return sqlc.StudentLectureRecord{}, nil
}

func (m *MockQuerier) UpdateUserPassword(ctx context.Context, arg sqlc.UpdateUserPasswordParams) (sqlc.User, error) {
	if m.UpdateUserPasswordFunc != nil {
		return m.UpdateUserPasswordFunc(ctx, arg)
	}
	return sqlc.User{}, nil
}

var _ sqlc.Querier = (*MockQuerier)(nil)
