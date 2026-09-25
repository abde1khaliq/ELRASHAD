package tests

import (
	"context"

	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
)

// MockQuerier implements sqlc.Querier for testing services in isolation
type MockQuerier struct {
	CreateGroupFn          func(ctx context.Context, name string) (sqlc.Group, error)
	CreateStudentFn        func(ctx context.Context, arg sqlc.CreateStudentParams) (sqlc.Student, error)
	CreateUserFn           func(ctx context.Context, arg sqlc.CreateUserParams) (sqlc.User, error)
	GetAllGroupsFn         func(ctx context.Context) ([]sqlc.Group, error)
	GetStudentsByGroupIdFn func(ctx context.Context, groupID int32) ([]sqlc.Student, error)
	GetUserByEmailFn       func(ctx context.Context, email string) (sqlc.User, error)
}

func (m *MockQuerier) CreateGroup(ctx context.Context, name string) (sqlc.Group, error) {
	if m.CreateGroupFn != nil {
		return m.CreateGroupFn(ctx, name)
	}
	return sqlc.Group{}, nil
}

func (m *MockQuerier) CreateStudent(ctx context.Context, arg sqlc.CreateStudentParams) (sqlc.Student, error) {
	if m.CreateStudentFn != nil {
		return m.CreateStudentFn(ctx, arg)
	}
	return sqlc.Student{}, nil
}

func (m *MockQuerier) CreateUser(ctx context.Context, arg sqlc.CreateUserParams) (sqlc.User, error) {
	if m.CreateUserFn != nil {
		return m.CreateUserFn(ctx, arg)
	}
	return sqlc.User{}, nil
}

func (m *MockQuerier) GetAllGroups(ctx context.Context) ([]sqlc.Group, error) {
	if m.GetAllGroupsFn != nil {
		return m.GetAllGroupsFn(ctx)
	}
	return nil, nil
}

func (m *MockQuerier) GetStudentsByGroupId(ctx context.Context, groupID int32) ([]sqlc.Student, error) {
	if m.GetStudentsByGroupIdFn != nil {
		return m.GetStudentsByGroupIdFn(ctx, groupID)
	}
	return nil, nil
}

func (m *MockQuerier) GetUserByEmail(ctx context.Context, email string) (sqlc.User, error) {
	if m.GetUserByEmailFn != nil {
		return m.GetUserByEmailFn(ctx, email)
	}
	return sqlc.User{}, nil
}

var _ sqlc.Querier = (*MockQuerier)(nil)
