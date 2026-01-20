import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Food, InsertFood } from "@shared/schema";

const API_BASE = "/api/foods";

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

export function useFoods(search?: string) {
  const queryParams = search ? `?search=${encodeURIComponent(search)}` : "";
  return useQuery<Food[]>({
    queryKey: [`${API_BASE}${queryParams}`],
    enabled: !!localStorage.getItem("access_token"),
  });
}

export function useCreateFood() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Omit<InsertFood, "userId" | "id" | "createdAt">) => {
      return apiFetch(API_BASE, {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [API_BASE] });
    },
  });
}

export function useUpdateFood() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<InsertFood> & { id: string }) => {
      return apiFetch(`${API_BASE}/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [API_BASE] });
    },
  });
}

export function useDeleteFood() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      return apiFetch(`${API_BASE}/${id}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [API_BASE] });
    },
  });
}
