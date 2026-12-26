// What a built-in module asks of the others. Kept apart from index.js, which imports every built-in module.
// index.js fills it in.
export const hooks = {
  // Just before a ban, while the bot can still write to the person: (guild, user, reason).
  beforeBan: async () => {},
};
