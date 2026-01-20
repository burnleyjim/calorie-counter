import { z } from "zod";
import {
  insertUserSchema,
  insertFoodSchema,
  insertFoodLogSchema,
  selectUserSchema,
  selectFoodSchema,
  selectFoodLogSchema
} from "./schema";

// Auth routes
export const authRoutes = {
  register: {
    method: "POST" as const,
    path: "/api/auth/register",
    body: z.object({
      email: z.string().email(),
      password: z.string().min(6),
      username: z.string().optional(),
    }),
    responses: {
      200: z.object({
        user: selectUserSchema,
        message: z.string(),
      }),
    },
  },
  login: {
    method: "POST" as const,
    path: "/api/auth/login",
    body: z.object({
      email: z.string().email(),
      password: z.string(),
    }),
    responses: {
      200: z.object({
        user: selectUserSchema,
        message: z.string(),
      }),
    },
  },
  logout: {
    method: "POST" as const,
    path: "/api/auth/logout",
    responses: {
      200: z.object({ message: z.string() }),
    },
  },
  me: {
    method: "GET" as const,
    path: "/api/auth/me",
    responses: {
      200: selectUserSchema,
    },
  },
};

// User routes
export const userRoutes = {
  updateProfile: {
    method: "PATCH" as const,
    path: "/api/user/profile",
    body: z.object({
      username: z.string().optional(),
      dailyPointsGoal: z.number().int().positive().optional(),
    }),
    responses: {
      200: selectUserSchema,
    },
  },
};

// Food routes
export const foodRoutes = {
  list: {
    method: "GET" as const,
    path: "/api/foods",
    query: z.object({
      search: z.string().optional(),
    }),
    responses: {
      200: z.array(selectFoodSchema),
    },
  },
  create: {
    method: "POST" as const,
    path: "/api/foods",
    body: insertFoodSchema.omit({ userId: true, id: true, createdAt: true }),
    responses: {
      201: selectFoodSchema,
    },
  },
  update: {
    method: "PATCH" as const,
    path: "/api/foods/:id",
    params: z.object({
      id: z.string().uuid(),
    }),
    body: insertFoodSchema.omit({ userId: true, id: true, createdAt: true }).partial(),
    responses: {
      200: selectFoodSchema,
    },
  },
  delete: {
    method: "DELETE" as const,
    path: "/api/foods/:id",
    params: z.object({
      id: z.string().uuid(),
    }),
    responses: {
      200: z.object({ message: z.string() }),
    },
  },
};

// Food log routes
export const foodLogRoutes = {
  list: {
    method: "GET" as const,
    path: "/api/food-logs",
    query: z.object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    }),
    responses: {
      200: z.array(selectFoodLogSchema),
    },
  },
  create: {
    method: "POST" as const,
    path: "/api/food-logs",
    body: insertFoodLogSchema.omit({ userId: true, id: true, createdAt: true }),
    responses: {
      201: selectFoodLogSchema,
    },
  },
  update: {
    method: "PATCH" as const,
    path: "/api/food-logs/:id",
    params: z.object({
      id: z.string().uuid(),
    }),
    body: insertFoodLogSchema.omit({ userId: true, id: true, createdAt: true }).partial(),
    responses: {
      200: selectFoodLogSchema,
    },
  },
  delete: {
    method: "DELETE" as const,
    path: "/api/food-logs/:id",
    params: z.object({
      id: z.string().uuid(),
    }),
    responses: {
      200: z.object({ message: z.string() }),
    },
  },
  summary: {
    method: "GET" as const,
    path: "/api/food-logs/summary",
    query: z.object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    }),
    responses: {
      200: z.object({
        totalCalories: z.number(),
        totalPoints: z.number(),
        totalProtein: z.number(),
        totalCarbs: z.number(),
        totalFat: z.number(),
        itemCount: z.number(),
      }),
    },
  },
};

export const routes = {
  auth: authRoutes,
  user: userRoutes,
  foods: foodRoutes,
  foodLogs: foodLogRoutes,
};
