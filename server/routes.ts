import type { Express, Request, Response } from "express";
import { supabaseAdmin } from "./db";
import { storage } from "./storage";
import { calculatePoints } from "../shared/schema";

// Middleware to check authentication
async function requireAuth(req: Request, res: Response, next: () => void) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const token = authHeader.substring(7);

  try {
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({ message: "Invalid token" });
    }

    req.user = { id: user.id, email: user.email! };
    next();
  } catch (error) {
    return res.status(401).json({ message: "Authentication failed" });
  }
}

export function registerRoutes(app: Express) {
  // Auth routes
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const { email, password, username } = req.body;

      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

      if (authError) {
        return res.status(400).json({ message: authError.message });
      }

      const user = await storage.createUser({
        id: authData.user.id,
        email,
        username: username || email.split("@")[0],
        dailyPointsGoal: 20,
      });

      const { data: sessionData } = await supabaseAdmin.auth.signInWithPassword({
        email,
        password,
      });

      res.json({
        user,
        session: sessionData.session,
        message: "Registration successful",
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      const { data, error } = await supabaseAdmin.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const user = await storage.getUserById(data.user.id);
      if (!user) {
        return res.status(404).json({ message: "User profile not found" });
      }

      res.json({
        user,
        session: data.session,
        message: "Login successful",
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/auth/logout", requireAuth, async (req: Request, res: Response) => {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader!.substring(7);

      await supabaseAdmin.auth.admin.signOut(token);
      res.json({ message: "Logout successful" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/auth/me", requireAuth, async (req: Request, res: Response) => {
    try {
      const user = await storage.getUserById(req.user!.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // User routes
  app.patch("/api/user/profile", requireAuth, async (req: Request, res: Response) => {
    try {
      const { username, dailyPointsGoal } = req.body;
      const user = await storage.updateUser(req.user!.id, {
        username,
        dailyPointsGoal,
      });
      res.json(user);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Food routes
  app.get("/api/foods", requireAuth, async (req: Request, res: Response) => {
    try {
      const search = req.query.search as string | undefined;
      const foods = await storage.getFoods(req.user!.id, search);
      res.json(foods);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/foods", requireAuth, async (req: Request, res: Response) => {
    try {
      const { name, calories, protein, carbs, fat, servingSize } = req.body;
      const points = calculatePoints(calories);

      const food = await storage.createFood(req.user!.id, {
        name,
        calories,
        points,
        protein: protein || 0,
        carbs: carbs || 0,
        fat: fat || 0,
        servingSize: servingSize || "1 serving",
        isCustom: true,
      });

      res.status(201).json(food);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/foods/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      if (updates.calories !== undefined) {
        updates.points = calculatePoints(updates.calories);
      }

      const food = await storage.updateFood(id, req.user!.id, updates);
      res.json(food);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/foods/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      await storage.deleteFood(id, req.user!.id);
      res.json({ message: "Food deleted" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Food log routes
  app.get("/api/food-logs", requireAuth, async (req: Request, res: Response) => {
    try {
      const date = req.query.date as string;
      if (!date) {
        return res.status(400).json({ message: "Date is required" });
      }
      const logs = await storage.getFoodLogs(req.user!.id, date);
      res.json(logs);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/food-logs", requireAuth, async (req: Request, res: Response) => {
    try {
      const data = req.body;
      const log = await storage.createFoodLog(req.user!.id, data);
      res.status(201).json(log);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/food-logs/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      if (updates.calories !== undefined) {
        updates.points = calculatePoints(updates.calories);
      }

      const log = await storage.updateFoodLog(id, req.user!.id, updates);
      res.json(log);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/food-logs/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      await storage.deleteFoodLog(id, req.user!.id);
      res.json({ message: "Food log deleted" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/food-logs/summary", requireAuth, async (req: Request, res: Response) => {
    try {
      const date = req.query.date as string;
      if (!date) {
        return res.status(400).json({ message: "Date is required" });
      }
      const summary = await storage.getFoodLogSummary(req.user!.id, date);
      res.json(summary);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
}

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
      };
    }
  }
}
