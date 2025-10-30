-- =====================================================
-- FASE 4: OTIMIZAÇÃO DE PERFORMANCE DO BANCO DE DADOS
-- Índices estratégicos para melhorar queries frequentes
-- =====================================================

-- ============== ÍNDICES PARA FOREIGN KEYS ==============
-- Melhoram drasticamente performance de JOINs

-- Tabela: paees (queries mais frequentes do sistema)
CREATE INDEX IF NOT EXISTS idx_paees_student_id ON paees(student_id);
CREATE INDEX IF NOT EXISTS idx_paees_group_id ON paees(group_id);
CREATE INDEX IF NOT EXISTS idx_paees_status ON paees(status);
CREATE INDEX IF NOT EXISTS idx_paees_created_at_desc ON paees(created_at DESC);

-- Tabela: peis (segunda mais consultada)
CREATE INDEX IF NOT EXISTS idx_peis_paee_id ON peis(paee_id);
CREATE INDEX IF NOT EXISTS idx_peis_coordinator_id ON peis(coordinator_id);
CREATE INDEX IF NOT EXISTS idx_peis_course_id ON peis(course_id);
CREATE INDEX IF NOT EXISTS idx_peis_status ON peis(status);
CREATE INDEX IF NOT EXISTS idx_peis_bond_id ON peis(bond_id);
CREATE INDEX IF NOT EXISTS idx_peis_created_at_desc ON peis(created_at DESC);

-- Tabela: peas (consultas por professor)
CREATE INDEX IF NOT EXISTS idx_peas_teacher_id ON peas(teacher_id);
CREATE INDEX IF NOT EXISTS idx_peas_pei_discipline_id ON peas(pei_discipline_id);
CREATE INDEX IF NOT EXISTS idx_peas_status ON peas(status);
CREATE INDEX IF NOT EXISTS idx_peas_prazo_conclusao ON peas(prazo_conclusao);

-- Tabela: rais
CREATE INDEX IF NOT EXISTS idx_rais_pea_id ON rais(pea_id);
CREATE INDEX IF NOT EXISTS idx_rais_status ON rais(status);
CREATE INDEX IF NOT EXISTS idx_rais_prazo_conclusao ON rais(prazo_conclusao);

-- Tabela: user_bonds (N+1 query resolvido, mas índice melhora JOIN)
CREATE INDEX IF NOT EXISTS idx_user_bonds_user_id_active ON user_bonds(user_id, active) WHERE type = 'Estudante';
CREATE INDEX IF NOT EXISTS idx_user_bonds_type_active ON user_bonds(type, active);

-- ============== ÍNDICES PARA QUERIES DE FILTROS ==============

-- Tabela: users (buscas e filtros frequentes)
CREATE INDEX IF NOT EXISTS idx_users_type ON users(type);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_responsible_id ON users(responsible_id);

-- Tabela: courses (filtros de ativo)
CREATE INDEX IF NOT EXISTS idx_courses_group_id_active ON courses(group_id, active);
CREATE INDEX IF NOT EXISTS idx_courses_coordenador_id ON courses(coordenador_id);

-- Tabela: disciplines (filtros de ativo e grupo)
CREATE INDEX IF NOT EXISTS idx_disciplines_group_id_active ON disciplines(group_id, active);
CREATE INDEX IF NOT EXISTS idx_disciplines_active ON disciplines(active);

-- Tabela: course_disciplines (JOINs hierárquicos frequentes)
CREATE INDEX IF NOT EXISTS idx_course_disciplines_discipline_id ON course_disciplines(discipline_id);
CREATE INDEX IF NOT EXISTS idx_course_disciplines_course_period_id ON course_disciplines(course_period_id);

-- Tabela: course_periods
CREATE INDEX IF NOT EXISTS idx_course_periods_course_id_active ON course_periods(course_id, active);

-- Tabela: course_semesters
CREATE INDEX IF NOT EXISTS idx_course_semesters_course_year_id_active ON course_semesters(course_year_id, active);

-- ============== ÍNDICES PARA MÓDULOS ==============

-- Módulos PAEE (queries por PAEE)
CREATE INDEX IF NOT EXISTS idx_paee_modules_paee_id ON paee_modules(paee_id);
CREATE INDEX IF NOT EXISTS idx_paee_modules_paee_module ON paee_modules(paee_id, module_number);

-- Módulos PEI
CREATE INDEX IF NOT EXISTS idx_pei_modules_pei_id ON pei_modules(pei_id);
CREATE INDEX IF NOT EXISTS idx_pei_modules_pei_module ON pei_modules(pei_id, module_number);

-- Módulos PEA
CREATE INDEX IF NOT EXISTS idx_pea_modules_pea_id ON pea_modules(pea_id);
CREATE INDEX IF NOT EXISTS idx_pea_modules_pea_module ON pea_modules(pea_id, module_number);

-- Módulos RAI
CREATE INDEX IF NOT EXISTS idx_rai_modules_rai_id ON rai_modules(rai_id);
CREATE INDEX IF NOT EXISTS idx_rai_modules_rai_module ON rai_modules(rai_id, module_number);

-- ============== ÍNDICES PARA DISCIPLINAS E RELACIONAMENTOS ==============

-- PEI Disciplines (queries frequentes em PEAs)
CREATE INDEX IF NOT EXISTS idx_pei_disciplines_pei_id ON pei_disciplines(pei_id);
CREATE INDEX IF NOT EXISTS idx_pei_disciplines_discipline_id ON pei_disciplines(discipline_id);

-- User Disciplines (queries por professor)
CREATE INDEX IF NOT EXISTS idx_user_disciplines_user_id_active ON user_disciplines(user_id, active);
CREATE INDEX IF NOT EXISTS idx_user_disciplines_discipline_id ON user_disciplines(discipline_id);
CREATE INDEX IF NOT EXISTS idx_user_disciplines_group_id ON user_disciplines(group_id);

-- ============== ÍNDICES PARA PERMISSÕES ==============

-- User Profiles (autenticação e permissões)
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_profile_id ON user_profiles(profile_id);

-- Profiles
CREATE INDEX IF NOT EXISTS idx_profiles_group_id ON profiles(group_id);
CREATE INDEX IF NOT EXISTS idx_profiles_name ON profiles(name);

-- Permissions
CREATE INDEX IF NOT EXISTS idx_permissions_profile_id ON permissions(profile_id);

-- ============== ÍNDICES PARA ALERTAS E AUDITORIA ==============

-- Deadline Alerts (queries por responsável/coordenador)
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_responsavel_id_status ON deadline_alerts(responsavel_id, status);
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_coordenador_id_status ON deadline_alerts(coordenador_id, status);
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_prazo_status ON deadline_alerts(prazo_vencimento, status);
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_tipo_registro ON deadline_alerts(tipo, registro_id);

-- Audit Logs (queries por usuário e tabela)
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_email ON audit_logs(user_email);
CREATE INDEX IF NOT EXISTS idx_audit_logs_table_name ON audit_logs(table_name);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at_desc ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);

-- ============== ÍNDICES PARA HISTÓRICO E COMENTÁRIOS ==============

-- Authorization History
CREATE INDEX IF NOT EXISTS idx_paee_auth_history_paee_id ON paee_authorization_history(paee_id);
CREATE INDEX IF NOT EXISTS idx_paee_auth_history_date_desc ON paee_authorization_history(authorization_date DESC);

-- Module Edit History
CREATE INDEX IF NOT EXISTS idx_module_edit_history_module_id ON module_edit_history(module_id);
CREATE INDEX IF NOT EXISTS idx_module_edit_history_editor_id ON module_edit_history(editor_id);
CREATE INDEX IF NOT EXISTS idx_module_edit_history_type ON module_edit_history(module_type);

-- Comments
CREATE INDEX IF NOT EXISTS idx_pea_rai_comments_pea_id ON pea_rai_comments(pea_id) WHERE pea_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_pea_rai_comments_rai_id ON pea_rai_comments(rai_id) WHERE rai_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_pea_rai_comments_user_id ON pea_rai_comments(user_id);

-- ============== ÍNDICES COMPOSTOS PARA QUERIES ESPECÍFICAS ==============

-- Busca de PAEEs por grupo e status (Dashboard/Reports)
CREATE INDEX IF NOT EXISTS idx_paees_group_status ON paees(group_id, status);

-- Busca de PEIs por PAEE e status
CREATE INDEX IF NOT EXISTS idx_peis_paee_status ON peis(paee_id, status);

-- Busca de PEAs por professor e status
CREATE INDEX IF NOT EXISTS idx_peas_teacher_status ON peas(teacher_id, status);

-- Busca de alertas pendentes próximos ao vencimento
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_pending ON deadline_alerts(prazo_vencimento, status) WHERE status = 'pendente';

-- ============== ANÁLISE DE PERFORMANCE ==============
-- Executar ANALYZE para atualizar estatísticas do planejador de queries
ANALYZE paees;
ANALYZE peis;
ANALYZE peas;
ANALYZE rais;
ANALYZE users;
ANALYZE user_bonds;
ANALYZE courses;
ANALYZE disciplines;
ANALYZE deadline_alerts;
ANALYZE audit_logs;