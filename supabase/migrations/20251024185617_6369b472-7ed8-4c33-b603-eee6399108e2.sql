-- Limpar disciplinas órfãs (sem vínculo com cursos)
DELETE FROM disciplines
WHERE id IN (
  SELECT d.id
  FROM disciplines d
  LEFT JOIN course_disciplines cd ON cd.discipline_id = d.id
  WHERE cd.id IS NULL
);