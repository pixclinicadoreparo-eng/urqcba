ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS warranty_terms text NOT NULL DEFAULT
'1) La garantía cubre exclusivamente la pieza o el trabajo detallado en esta orden de servicio, por el plazo indicado y a partir de la fecha de entrega del equipo.
2) Para hacerla efectiva hay que presentar esta orden de servicio (comprobante) y el equipo. Sin el comprobante no se puede reclamar.
3) La garantía se pierde si el equipo fue abierto, manipulado o reparado por terceros, o si sufrió golpes, caída de líquidos o humedad, corrosión, sobretensión, cortes de luz o un uso indebido.
4) No cubre daños físicos en carcasa, pantalla, botones ni conectores, ni fallas distintas a la reparada.
5) Los repuestos que no se instalaron no tienen garantía. Los repuestos genéricos o alternativos tienen el plazo indicado en el presupuesto.
6) Si la falla reclamada no está cubierta por la garantía, se presupuesta por separado y recién se repara con tu aprobación.
7) No nos hacemos responsables por la pérdida de fotos, contactos, archivos o cuentas del usuario. Es recomendable hacer copia de seguridad antes de entregar el equipo.
8) La seña no se devuelve cuando el trabajo ya fue realizado o el repuesto ya fue comprado.
9) El equipo listo se avisa por WhatsApp. Pasados 30 días sin retirarlo se conserva por 90 días y después de ese plazo no nos hacemos responsables por su custodia.
10) Todo reclamo se presenta por WhatsApp al número del comprobante o en el local de Humberto Primo 4916, Villa Urquiza, Córdoba.';

GRANT SELECT ON public.site_settings TO anon;
GRANT SELECT, UPDATE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;