const PDA_ROLES = new Set(['STAFF', 'MANAGER', 'ADMIN']);

export function canEnterPda(role) {
  return PDA_ROLES.has(role);
}
