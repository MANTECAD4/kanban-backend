import {
  SubmitBoardDto,
  SubmitCategoryDto,
  SubmitTaskDto,
  RegisterUserDto,
  SubmitSubtaskDto,
} from "../../src/application/dtos";
import { IconColor } from "../../src/application/dtos/shared";
import { TaskPriority } from "../../src/domain/entities";

// Auth
export const mockUserData1: RegisterUserDto = {
  name: "test user 1",
  email: "test1@gmail.com",
  password: "abc123",
};
export const mockUserData2: RegisterUserDto = {
  name: "test user 2",
  email: "test2@gmail.com",
  password: "abc123",
};
export const mockUserData3: RegisterUserDto = {
  name: "test user 3",
  email: "test3@gmail.com",
  password: "abc123",
};

// Boards

export const mockBoardData1: SubmitBoardDto = {
  name: "test board 1",
  description: "test board description",
  slug: "",
  icon: "",
  iconColor: IconColor.RED,
};
export const mockBoardData2: SubmitBoardDto = {
  name: "test board 2",
  description: "test board description",
  slug: "",
  icon: "",
  iconColor: IconColor.RED,
};
export const mockBoardData3: SubmitBoardDto = {
  name: "test board 3",
  description: "test board description",
  slug: "",
  icon: "",
  iconColor: IconColor.RED,
};

// Status Columns

export const mockStatusColumnData1: SubmitCategoryDto = {
  name: "test status column 1",
  icon: "tag",
};
export const mockStatusColumnData2: SubmitCategoryDto = {
  name: "test status column 2",
  icon: "tag",
};
export const mockStatusColumnData3: SubmitCategoryDto = {
  name: "test status column 3",
  icon: "tag",
};

// Tasks
export const mockTask1: SubmitTaskDto = {
  title: "test task 1",
  description: "some description for task 1",

  dueDate: new Date("2026-01-01"),
  priority: TaskPriority.Urgent,
  slug: "test-task-1",
  tags: [],
};
export const mockTask2: SubmitTaskDto = {
  title: "test task 2",
  description: "some description for task 2",

  dueDate: new Date("2026-01-01"),
  priority: TaskPriority.Medium,
  slug: "test-task-2",
  tags: [],
};
export const mockTask3: SubmitTaskDto = {
  title: "test task 3",
  description: "some description for task 3",

  dueDate: new Date("2026-01-01"),
  priority: TaskPriority.Low,
  slug: "test-task-3",
  tags: [],
};

// Subtasks
export const mockSubtask1: SubmitSubtaskDto = {
  description: "Some description for subastk 1",
};
export const mockSubtask2: SubmitSubtaskDto = {
  description: "Some description for subastk 2",
};
export const mockSubtask3: SubmitSubtaskDto = {
  description: "Some description for subastk 3",
};
