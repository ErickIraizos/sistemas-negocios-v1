import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useDbStatus() {
  return useQuery({
    queryKey: [api.db.status.path],
    queryFn: async () => {
      const res = await fetch(api.db.status.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch DB status");
      const data = await res.json();
      return api.db.status.responses[200].parse(data);
    },
    // Poll every 5 seconds for live status
    refetchInterval: 5000,
  });
}

export function useDbStructure() {
  return useQuery({
    queryKey: [api.db.structure.path],
    queryFn: async () => {
      const res = await fetch(api.db.structure.path, { credentials: "include" });
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.message || "Failed to fetch DB structure");
      }
      const data = await res.json();
      return api.db.structure.responses[200].parse(data);
    },
  });
}

export function useDbQuery() {
  return useMutation({
    mutationFn: async (query: string) => {
      const payload = api.db.query.input.parse({ query });
      const res = await fetch(api.db.query.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });

      if (!res.ok) {
        let errorMsg = "Query failed";
        try {
          const errData = await res.json();
          errorMsg = errData.error || errData.message || errorMsg;
        } catch (e) {
          // Ignore parse error
        }
        throw new Error(errorMsg);
      }

      const data = await res.json();
      return api.db.query.responses[200].parse(data);
    },
  });
}
