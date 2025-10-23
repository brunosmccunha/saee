-- FASE 1: Reestruturação Completa (sem conflitos de trigger)

-- Primeiro remover todos os triggers e functions conflitantes
DROP TRIGGER IF EXISTS prevent_year_deletion_with_semesters ON course_years CASCADE;
DROP FUNCTION IF EXISTS year_has_semesters(uuid) CASCADE;
DROP FUNCTION IF EXISTS semester_has_disciplines(uuid) CASCADE;
DROP FUNCTION IF EXISTS prevent_year_deletion_with_semesters() CASCADE;

-- 1.1 Adicionar campo turnos em courses
ALTER TABLE courses 
ADD COLUMN IF NOT EXISTS turnos text[] DEFAULT '{}';

COMMENT ON COLUMN courses.turnos IS 'Turnos oferecidos: Matutino, Vespertino, Noturno, Integral';

-- 1.2 Renomear course_years para course_periods
ALTER TABLE course_years RENAME TO course_periods;
ALTER TABLE course_periods RENAME COLUMN year TO period_number;
ALTER TABLE course_periods ADD COLUMN period_type text NOT NULL DEFAULT 'period';

ALTER TABLE course_periods ADD CONSTRAINT check_period_type 
CHECK (period_type IN ('year', 'period'));

ALTER TABLE course_periods ADD CONSTRAINT check_period_limits 
CHECK (
  (period_type = 'year' AND period_number BETWEEN 1 AND 4) OR
  (period_type = 'period' AND period_number BETWEEN 1 AND 10)
);

COMMENT ON TABLE course_periods IS 'Períodos (1-10) ou anos (1-4) de um curso';
COMMENT ON COLUMN course_periods.period_number IS 'Número do período (1-10) ou ano (1-4)';
COMMENT ON COLUMN course_periods.period_type IS 'year = Técnico Integrado | period = demais cursos';

-- 1.3 Migrar course_disciplines para usar course_period_id
ALTER TABLE course_disciplines ADD COLUMN course_period_id uuid;
ALTER TABLE course_disciplines ADD CONSTRAINT fk_course_disciplines_period 
FOREIGN KEY (course_period_id) REFERENCES course_periods(id) ON DELETE CASCADE;

ALTER TABLE course_disciplines DROP COLUMN course_semester_id;

-- 1.4 Modificar tabela peis
ALTER TABLE peis ADD COLUMN school_year integer NOT NULL DEFAULT 2025;
ALTER TABLE peis ADD COLUMN school_semester text NOT NULL DEFAULT '2025.1';
ALTER TABLE peis ADD COLUMN course_period_id uuid;
ALTER TABLE peis ADD CONSTRAINT fk_peis_course_period 
FOREIGN KEY (course_period_id) REFERENCES course_periods(id) ON DELETE RESTRICT;

ALTER TABLE peis DROP COLUMN course_semester_id;

COMMENT ON COLUMN peis.school_year IS 'Ano letivo (ex: 2025)';
COMMENT ON COLUMN peis.school_semester IS 'Semestre letivo (ex: 2025.1)';
COMMENT ON COLUMN peis.turno IS 'Turno do PEI para filtrar disciplinas corretas';
COMMENT ON COLUMN peis.course_period_id IS 'Período/ano do curso ao qual o PEI se refere';

-- 1.5 Adicionar justification em pei_disciplines
ALTER TABLE pei_disciplines ADD COLUMN justification text;
COMMENT ON COLUMN pei_disciplines.justification IS 'Justificativa obrigatória quando needs_adaptation = false';

-- 1.6 Criar nova function e trigger
CREATE OR REPLACE FUNCTION period_has_disciplines(period_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (SELECT 1 FROM public.course_disciplines WHERE course_period_id = period_uuid)
$function$;

CREATE OR REPLACE FUNCTION prevent_period_deletion_with_disciplines()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF period_has_disciplines(OLD.id) THEN
    RAISE EXCEPTION 'Não é possível excluir um período/ano que possui disciplinas cadastradas.';
  END IF;
  RETURN OLD;
END;
$function$;

CREATE TRIGGER prevent_period_deletion_with_disciplines
  BEFORE DELETE ON course_periods
  FOR EACH ROW EXECUTE FUNCTION prevent_period_deletion_with_disciplines();