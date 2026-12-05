CREATE TABLE public.mensagens_frequentes (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  titulo text NOT NULL CHECK (char_length(btrim(titulo)) BETWEEN 1 AND 60),
  texto text NOT NULL CHECK (char_length(btrim(texto)) BETWEEN 1 AND 4000),
  ordem integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX mensagens_frequentes_ordem_idx ON public.mensagens_frequentes (ordem, id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mensagens_frequentes TO authenticated;
GRANT ALL ON public.mensagens_frequentes TO service_role;
ALTER TABLE public.mensagens_frequentes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Equipe lê mensagens frequentes" ON public.mensagens_frequentes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Super-admin cria mensagens frequentes" ON public.mensagens_frequentes FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'super-admin')));
CREATE POLICY "Super-admin edita mensagens frequentes" ON public.mensagens_frequentes FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'super-admin'))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'super-admin')));
CREATE POLICY "Super-admin exclui mensagens frequentes" ON public.mensagens_frequentes FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'super-admin')));
CREATE TRIGGER update_mensagens_frequentes_updated_at BEFORE UPDATE ON public.mensagens_frequentes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();