const ROOM_CHARACTERS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

export function createRoomCode(length = 5) {
  const bytes = crypto.getRandomValues(new Uint32Array(length));

  return Array.from(bytes, (value) => ROOM_CHARACTERS[value % ROOM_CHARACTERS.length]).join("");
}
