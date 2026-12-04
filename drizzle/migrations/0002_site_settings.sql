CREATE TABLE public.site_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  whatsapp text NOT NULL DEFAULT '3515415397',
  phone_display text NOT NULL DEFAULT '351 541-5397',
  hours text NOT NULL DEFAULT '',
  announcement text NOT NULL DEFAULT '',
  hero_title text NOT NULL DEFAULT 'Reparamos lo que',
  hero_highlight text NOT NULL DEFAULT 'usás todos los días',
  hero_subtitle text NOT NULL DEFAULT 'Celulares, computadoras, TVs, consolas Xbox y PlayStation, lavarropas y electrónica en general. Diagnóstico claro y presupuesto antes de reparar.',
  about text NOT NULL DEFAULT 'Reparación de celulares, computadoras, TVs, consolas, lavarropas y electrónica en general en Villa Urquiza, Córdoba.',
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_settings TO anon;
GRANT SELECT, UPDATE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads site settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admin updates site settings" ON public.site_settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER site_settings_updated_at BEFORE UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
INSERT INTO public.site_settings (id) VALUES (1);