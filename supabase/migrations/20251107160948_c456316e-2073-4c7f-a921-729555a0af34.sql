-- FASE 1.1: Adicionar 'guardian' ao enum profile_type
ALTER TYPE profile_type ADD VALUE IF NOT EXISTS 'guardian';