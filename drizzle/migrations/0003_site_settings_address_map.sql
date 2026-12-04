ALTER TABLE public.site_settings
  ADD COLUMN address_street text NOT NULL DEFAULT 'Humberto Primo 4916',
  ADD COLUMN address_neighborhood text NOT NULL DEFAULT 'Villa Urquiza',
  ADD COLUMN address_city text NOT NULL DEFAULT 'Córdoba, Córdoba',
  ADD COLUMN map_lat double precision,
  ADD COLUMN map_lng double precision,
  ADD COLUMN map_zoom integer NOT NULL DEFAULT 16;
COMMENT ON COLUMN public.site_settings.map_lat IS 'Pin latitude; NULL means the map searches the address text';
COMMENT ON COLUMN public.site_settings.map_lng IS 'Pin longitude; NULL means the map searches the address text';