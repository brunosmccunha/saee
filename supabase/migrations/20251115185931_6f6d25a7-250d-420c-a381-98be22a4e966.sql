-- Remove orphaned bond temp_1992878 created by migration artifact
-- This bond was accidentally created during ID sync migration 20251112222321
-- User Bruno should only have 2 bonds: 1992878 (Técnico) and 20241650003 (Estudante)

DELETE FROM user_bonds 
WHERE id = '01a28b58-3c60-45c9-b73b-f6ce719f5fed'
  AND identifier = 'temp_1992878'
  AND user_id = '8a3c022a-1679-4676-91e2-253a1b3bde99'
  AND used_in_history = false;