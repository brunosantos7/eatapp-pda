import { canEnterPda } from './access';

describe('canEnterPda', () => {
  it('lets floor and management accounts in', () => {
    expect(canEnterPda('STAFF')).toBe(true);
    expect(canEnterPda('MANAGER')).toBe(true);
    expect(canEnterPda('ADMIN')).toBe(true);
  });

  it('keeps the station screen out', () => {
    expect(canEnterPda('STATION')).toBe(false);
    expect(canEnterPda(undefined)).toBe(false);
  });
});
