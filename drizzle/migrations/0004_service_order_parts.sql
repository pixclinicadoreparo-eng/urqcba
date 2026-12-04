CREATE TABLE public.service_order_parts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_order_id uuid NOT NULL REFERENCES public.service_orders(id) ON DELETE CASCADE,
  description text NOT NULL,
  quantity numeric NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit_cost numeric NOT NULL DEFAULT 0 CHECK (unit_cost >= 0),
  used_on date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.service_order_parts TO authenticated;
GRANT ALL ON public.service_order_parts TO service_role;

ALTER TABLE public.service_order_parts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin manages order parts"
ON public.service_order_parts
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE INDEX service_order_parts_order_idx ON public.service_order_parts(service_order_id);
CREATE INDEX service_order_parts_used_on_idx ON public.service_order_parts(used_on);