-- Criar bucket para declarações de recusa assinadas
INSERT INTO storage.buckets (id, name, public)
VALUES ('paee-refusal-declarations', 'paee-refusal-declarations', true)
ON CONFLICT (id) DO NOTHING;

-- RLS policies para o bucket
CREATE POLICY "CLAI e admins podem fazer upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'paee-refusal-declarations' AND
  (
    is_system_admin((auth.jwt() ->> 'email')) OR
    EXISTS (
      SELECT 1 FROM paees p
      WHERE p.id::text = (storage.foldername(name))[1]
      AND (
        user_has_profile_in_group((auth.jwt() ->> 'email'), p.group_id, 'CLAI') OR
        is_group_admin((auth.jwt() ->> 'email'), p.group_id)
      )
    )
  )
);

CREATE POLICY "CLAI e admins podem deletar"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'paee-refusal-declarations' AND
  (
    is_system_admin((auth.jwt() ->> 'email')) OR
    EXISTS (
      SELECT 1 FROM paees p
      WHERE p.id::text = (storage.foldername(name))[1]
      AND (
        user_has_profile_in_group((auth.jwt() ->> 'email'), p.group_id, 'CLAI') OR
        is_group_admin((auth.jwt() ->> 'email'), p.group_id)
      )
    )
  )
);

CREATE POLICY "Todos podem visualizar arquivos públicos"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'paee-refusal-declarations');