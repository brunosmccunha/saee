-- Corrigir group_id das disciplinas que estão em Administração Geral
-- mas pertencem a cursos do grupo João Pessoa
UPDATE disciplines
SET 
  group_id = 'e7ea0b59-2dcb-46c1-8756-0bb6f560e974',
  updated_at = NOW()
WHERE group_id = 'b43f1108-8c26-42bd-a093-13b24fa4449e'
  AND id IN (
    SELECT DISTINCT d.id
    FROM disciplines d
    JOIN course_disciplines cd ON cd.discipline_id = d.id
    JOIN course_periods cp ON cp.id = cd.course_period_id
    JOIN courses c ON c.id = cp.course_id
    WHERE c.group_id = 'e7ea0b59-2dcb-46c1-8756-0bb6f560e974'
  );