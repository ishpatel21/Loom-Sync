/**
 * Room and auth utilities for the signaling relay.
 */

const ROOM_PATTERN = /^[\w-]{1,64}$/;

/**
 * Returns true if the roomId is non-empty and uses only safe characters.
 */
export function validateRoom(roomId: string): boolean {
  return ROOM_PATTERN.test(roomId);
}

/**
 * Validates a bearer token from the Authorization header.
 * Swap the placeholder logic here for your real auth mechanism
 * (e.g. JWT verification, Supabase session check, etc.).
 */
export function validateAuth(authHeader: string | undefined): boolean {
  if (!authHeader?.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7);
  // TODO: verify token signature / expiry
  return token.length > 0;
}
