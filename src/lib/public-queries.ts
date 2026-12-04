import { queryOptions } from "@tanstack/react-query";
import { getSiteSettings, listGames, listProducts } from "./public-data.functions";

export const productsQuery = queryOptions({
  queryKey: ["public", "products"],
  queryFn: () => listProducts(),
});

export const gamesQuery = queryOptions({
  queryKey: ["public", "games"],
  queryFn: () => listGames(),
});

export const settingsQuery = queryOptions({
  queryKey: ["public", "settings"],
  queryFn: () => getSiteSettings(),
});
