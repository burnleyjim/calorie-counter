import { supabaseAdmin } from "./db";
import type { User, InsertUser, Food, InsertFood, FoodLog, InsertFoodLog } from "../shared/schema";

export class Storage {
  // User operations
  async createUser(data: InsertUser): Promise<User> {
    const { data: user, error } = await supabaseAdmin
      .from("users")
      .insert(data)
      .select()
      .single();

    if (error) throw new Error(`Failed to create user: ${error.message}`);
    return user;
  }

  async getUserById(id: string): Promise<User | null> {
    const { data, error } = await supabaseAdmin
      .from("users")
      .select()
      .eq("id", id)
      .maybeSingle();

    if (error) throw new Error(`Failed to get user: ${error.message}`);
    return data;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const { data, error } = await supabaseAdmin
      .from("users")
      .select()
      .eq("email", email)
      .maybeSingle();

    if (error) throw new Error(`Failed to get user by email: ${error.message}`);
    return data;
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User> {
    const { data: user, error } = await supabaseAdmin
      .from("users")
      .update(data)
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(`Failed to update user: ${error.message}`);
    return user;
  }

  // Food operations
  async getFoods(userId: string, search?: string): Promise<Food[]> {
    let query = supabaseAdmin
      .from("foods")
      .select()
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (search) {
      query = query.ilike("name", `%${search}%`);
    }

    const { data, error } = await query;

    if (error) throw new Error(`Failed to get foods: ${error.message}`);
    return data || [];
  }

  async createFood(userId: string, data: Omit<InsertFood, "userId">): Promise<Food> {
    const { data: food, error } = await supabaseAdmin
      .from("foods")
      .insert({ ...data, user_id: userId })
      .select()
      .single();

    if (error) throw new Error(`Failed to create food: ${error.message}`);
    return food;
  }

  async updateFood(id: string, userId: string, data: Partial<Omit<InsertFood, "userId">>): Promise<Food> {
    const { data: food, error } = await supabaseAdmin
      .from("foods")
      .update(data)
      .eq("id", id)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) throw new Error(`Failed to update food: ${error.message}`);
    return food;
  }

  async deleteFood(id: string, userId: string): Promise<void> {
    const { error } = await supabaseAdmin
      .from("foods")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw new Error(`Failed to delete food: ${error.message}`);
  }

  // Food log operations
  async getFoodLogs(userId: string, date: string): Promise<FoodLog[]> {
    const { data, error } = await supabaseAdmin
      .from("food_logs")
      .select()
      .eq("user_id", userId)
      .eq("log_date", date)
      .order("created_at", { ascending: false });

    if (error) throw new Error(`Failed to get food logs: ${error.message}`);
    return data || [];
  }

  async createFoodLog(userId: string, data: Omit<InsertFoodLog, "userId">): Promise<FoodLog> {
    const { data: log, error } = await supabaseAdmin
      .from("food_logs")
      .insert({ ...data, user_id: userId })
      .select()
      .single();

    if (error) throw new Error(`Failed to create food log: ${error.message}`);
    return log;
  }

  async updateFoodLog(id: string, userId: string, data: Partial<Omit<InsertFoodLog, "userId">>): Promise<FoodLog> {
    const { data: log, error } = await supabaseAdmin
      .from("food_logs")
      .update(data)
      .eq("id", id)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) throw new Error(`Failed to update food log: ${error.message}`);
    return log;
  }

  async deleteFoodLog(id: string, userId: string): Promise<void> {
    const { error } = await supabaseAdmin
      .from("food_logs")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw new Error(`Failed to delete food log: ${error.message}`);
  }

  async getFoodLogSummary(userId: string, date: string) {
    const logs = await this.getFoodLogs(userId, date);

    const summary = logs.reduce(
      (acc, log) => ({
        totalCalories: acc.totalCalories + log.calories * log.servings,
        totalPoints: acc.totalPoints + log.points * log.servings,
        totalProtein: acc.totalProtein + (log.protein || 0) * log.servings,
        totalCarbs: acc.totalCarbs + (log.carbs || 0) * log.servings,
        totalFat: acc.totalFat + (log.fat || 0) * log.servings,
        itemCount: acc.itemCount + 1,
      }),
      {
        totalCalories: 0,
        totalPoints: 0,
        totalProtein: 0,
        totalCarbs: 0,
        totalFat: 0,
        itemCount: 0,
      }
    );

    return summary;
  }
}

export const storage = new Storage();
