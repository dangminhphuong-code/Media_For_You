const TABLE = "users";

export function mapUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    full_name: row.full_name,
    email: row.email,
    created_at: new Date(row.created_at).toISOString()
  };
}

export function createUserRepository(db) {
  return {
    async create(user) {
      const [row] = await db(TABLE)
        .insert(user)
        .returning(["id", "full_name", "email", "created_at"]);
      return mapUser(row);
    },

    async findById(id) {
      const row = await db(TABLE)
        .select("id", "full_name", "email", "created_at")
        .where({ id })
        .first();
      return mapUser(row);
    },

    async findByEmailWithPassword(email) {
      return db(TABLE)
        .select("id", "full_name", "email", "password_hash", "created_at")
        .where({ email })
        .first();
    }
  };
}
