
## Security decisions
- initial-setup requires the INITIAL_SETUP_TOKEN secret via x-setup-token header; unset = setup disabled (prevents admin takeover).
- PEI sign-offs (assinaturas, data_conclusao, concluido_por) are derived server-side in save_pei_module_secure; client values are ignored.
- Access-checker SQL functions taking another user id must be guarded with is_self_or_privileged or have EXECUTE revoked from client roles.
- paee-refusal-declarations bucket is private; store file path, never public URLs.
- Group deletion goes only through RPC delete_permission_group (SECURITY DEFINER, intentionally executable by authenticated; guards admin inside); groups table is audited by audit_groups_trigger.
