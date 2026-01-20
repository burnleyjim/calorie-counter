import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { FoodLog, InsertFoodLog } from "@shared/schema";

const API_BASE = "/api/food-logs";

async function apiFetch(url: string, options?: RequestInit) {
  const token = localStorage.getItem("access_token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (options?.headers) {
    Object.assign(headers, options.headers);
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Request failed");
  }

  return res.json();
}

export function useFoodLogs(date: string) {
  return useQuery<FoodLog[]>({
    queryKey: [`${API_BASE}?date=${date}`],
    enabled: !!localStorage.getItem("access_token") && !!date,
  });
}

export function useFoodLogSummary(date: string) {
  return useQuery<{
    totalCalories: number;
    totalPoints: number;
    totalProtein: number;
    totalCarbs: number;
    totalFat: number;
    itemCount: number;
  }>({
    queryKey: [`${API_BASE}/summary?date=${date}`],
    enabled: !!localStorage.getItem("access_token") && !!date,
  });
}

export function useCreateFoodLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Omit<InsertFoodLog, "userId" | "id" | "createdAt">) => {
      return apiFetch(API_BASE, {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [`${API_BASE}?date=${variables.logDate}`] });
      queryClient.invalidateQueries({ queryKey: [`${API_BASE}/summary?date=${variables.logDate}`] });
    },
  });
}

export function useUpdateFoodLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<InsertFoodLog> & { id: string; logDate: string }) => {
      return apiFetch(`${API_BASE}/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [`${API_BASE}?date=${variables.logDate}`] });
      queryClient.invalidateQueries({ queryKey: [`${API_BASE}/summary?date=${variables.logDate}`] });
    },
  });
}

export function useDeleteFoodLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, logDate }: { id: string; logDate: string }) => {
      return apiFetch(`${API_BASE}/${id}`, {
        method: "DELETE",
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [`${API_BASE}?date=${variables.logDate}`] });
      queryClient.invalidateQueries({ queryKey: [`${API_BASE}/summary?date=${variables.logDate}`] });
    },
  });
}
