import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type OrderWithClient = Tables<"service_orders"> & { clients: Pick<Tables<"clients">, "id" | "name" | "phone"> | null };
export type QuoteWithClient = Tables<"quotes"> & { clients: Pick<Tables<"clients">, "id" | "name" | "phone"> | null };
export type PartWithOrder = Tables<"service_order_parts"> & { service_orders: Pick<Tables<"service_orders">, "number"> | null };

export function useOrderParts(orderId: string) {
  return useQuery({
    queryKey: ["admin", "order-parts", orderId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_order_parts")
        .select("*")
        .eq("service_order_id", orderId)
        .order("used_on", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useParts() {
  return useQuery({
    queryKey: ["admin", "parts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_order_parts")
        .select("*, service_orders(number)")
        .order("used_on", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as PartWithOrder[];
    },
  });
}

export function useOrders() {
  return useQuery({
    queryKey: ["admin", "orders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_orders")
        .select("*, clients(id, name, phone)")
        .order("number", { ascending: false });
      if (error) throw error;
      return data as OrderWithClient[];
    },
  });
}

export function useQuotes() {
  return useQuery({
    queryKey: ["admin", "quotes"],
    queryFn: async () => {
      const { data, error } = await supabase.from("quotes").select("*, clients(id, name, phone)").order("number", { ascending: false });
      if (error) throw error;
      return data as QuoteWithClient[];
    },
  });
}

export function useTransactions() {
  return useQuery({
    queryKey: ["admin", "transactions"],
    queryFn: async () => {
      const { data, error } = await supabase.from("transactions").select("*").order("date", { ascending: false }).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useMessages() {
  return useQuery({
    queryKey: ["admin", "messages"],
    queryFn: async () => {
      const { data, error } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useAdminProducts() {
  return useQuery({
    queryKey: ["admin", "products"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").order("name");
      if (error) throw error;
      return data;
    },
  });
}

export function useAdminGames() {
  return useQuery({
    queryKey: ["admin", "games"],
    queryFn: async () => {
      const { data, error } = await supabase.from("xbox_games").select("*").order("title");
      if (error) throw error;
      return data;
    },
  });
}
