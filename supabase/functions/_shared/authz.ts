// Shared authorization helpers for edge functions (service-role client required).
// deno-lint-ignore-file no-explicit-any

export async function getCaller(admin: any, req: Request) {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7);
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data?.user?.email) return null;
  const { data: row } = await admin
    .from('users')
    .select('id, birth_date, active')
    .eq('email', data.user.email)
    .maybeSingle();
  if (!row || row.active === false) return null;
  return { authUser: data.user, user: row as { id: string; birth_date: string | null } };
}

export async function isSystemAdmin(admin: any, email: string): Promise<boolean> {
  const { data } = await admin.rpc('get_all_user_permissions_data', { user_email: email });
  return !!(data?.is_system_admin || data?.is_administracao_geral);
}

export async function getPermissions(admin: any, email: string): Promise<string[]> {
  const { data } = await admin.rpc('get_user_permissions', { _user_email: email });
  return (data || []).map((p: any) => p.permission);
}

/** Staff allowed to manage a PAEE's authorization: system admins, or users with
 *  edit_paee permission who belong to a profile in the PAEE's group. */
export async function canManagePaee(admin: any, userId: string, email: string, paeeId: string) {
  if (await isSystemAdmin(admin, email)) return true;
  const { data: paee } = await admin.from('paees').select('group_id').eq('id', paeeId).maybeSingle();
  if (!paee) return false;
  // The edit_paee permission must come from a profile that belongs to the PAEE's group.
  const { data: rows } = await admin
    .from('user_profiles')
    .select('profile_id, profiles!inner(group_id, permissions!inner(permission))')
    .eq('user_id', userId)
    .eq('profiles.group_id', paee.group_id)
    .eq('profiles.permissions.permission', 'edit_paee')
    .limit(1);
  return !!(rows && rows.length > 0);
}

/** The person entitled to answer a PAEE authorization: the adult student or the minor's guardian. */
export async function isPaeeAuthorizer(admin: any, userId: string, paeeId: string) {
  const { data } = await admin
    .from('paees')
    .select('student:users!paees_student_id_fkey(id, responsible_id)')
    .eq('id', paeeId)
    .maybeSingle();
  const s = data?.student as any;
  if (!s) return false;
  return s.id === userId || s.responsible_id === userId;
}

export function json(body: unknown, status: number, cors: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });
}
