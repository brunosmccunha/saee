-- Limpar todos os dados de cursos para começar do zero
-- ATENÇÃO: Isto apagará TODOS os cursos, anos, semestres e disciplinas associadas

-- 1. Remover todas as disciplinas de cursos
DELETE FROM course_disciplines;

-- 2. Remover todos os semestres
DELETE FROM course_semesters;

-- 3. Remover todos os anos
DELETE FROM course_years;

-- 4. Remover todos os cursos
DELETE FROM courses;