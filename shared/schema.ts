import { pgTable, text, integer, timestamp, uuid, real, date, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// User profiles table
export const users = pgTable("users", {
  id: uuid("id").primaryKey(),
  email: text("email").notNull().unique(),
  username: text("username"),
  dailyPointsGoal: integer("daily_points_goal").notNull().default(20),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Foods table - stores food items for each user
export const foods = pgTable("foods", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  calories: integer("calories").notNull(),
  points: real("points").notNull(), // calculated as calories / 100, rounded to 0.5
  protein: real("protein").default(0),
  carbs: real("carbs").default(0),
  fat: real("fat").default(0),
  servingSize: text("serving_size").default("1 serving"),
  isCustom: boolean("is_custom").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Food logs table - tracks daily food intake
export const foodLogs = pgTable("food_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  foodId: uuid("food_id").references(() => foods.id, { onDelete: "set null" }),
  foodName: text("food_name").notNull(), // denormalized for history
  calories: integer("calories").notNull(),
  points: real("points").notNull(),
  protein: real("protein").default(0),
  carbs: real("carbs").default(0),
  fat: real("fat").default(0),
  servingSize: text("serving_size").default("1 serving"),
  servings: real("servings").notNull().default(1),
  logDate: date("log_date").notNull(), // YYYY-MM-DD format
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Zod schemas for validation
export const insertUserSchema = createInsertSchema(users, {
  email: z.string().email(),
  username: z.string().min(1).optional(),
  dailyPointsGoal: z.number().int().positive().default(20),
});

export const insertFoodSchema = createInsertSchema(foods, {
  name: z.string().min(1),
  calories: z.number().int().nonnegative(),
  points: z.number().nonnegative(),
  protein: z.number().nonnegative().optional(),
  carbs: z.number().nonnegative().optional(),
  fat: z.number().nonnegative().optional(),
  servingSize: z.string().optional(),
});

export const insertFoodLogSchema = createInsertSchema(foodLogs, {
  foodName: z.string().min(1),
  calories: z.number().int().nonnegative(),
  points: z.number().nonnegative(),
  servings: z.number().positive().default(1),
  logDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const selectUserSchema = createSelectSchema(users);
export const selectFoodSchema = createSelectSchema(foods);
export const selectFoodLogSchema = createSelectSchema(foodLogs);

// Helper function to calculate points from calories
export function calculatePoints(calories: number): number {
  return Math.round((calories / 100) * 2) / 2; // Round to nearest 0.5
}

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Food = typeof foods.$inferSelect;
export type InsertFood = z.infer<typeof insertFoodSchema>;
export type FoodLog = typeof foodLogs.$inferSelect;
export type InsertFoodLog = z.infer<typeof insertFoodLogSchema>;
