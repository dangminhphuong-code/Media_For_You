const TABLE = "songs";

export function mapSong(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    artist: row.artist,
    duration_seconds: row.duration_seconds,
    genre: row.genre,
    audio_url: row.audio_url,
    created_at: new Date(row.created_at).toISOString()
  };
}

export function createSongRepository(db) {
  return {
    async findById(id) {
      const row = await db(TABLE).select("*").where({ id }).first();
      return mapSong(row);
    },

    async findAll({ limit, offset }) {
      const rows = await db(TABLE)
        .select("*")
        .orderBy("created_at", "desc")
        .limit(limit)
        .offset(offset);
      return rows.map(mapSong);
    },

    async countAll() {
      const row = await db(TABLE).count({ count: "*" }).first();
      return Number(row?.count ?? 0);
    },

    async findByIds(ids) {
      if (!ids?.length) return [];
      const rows = await db(TABLE).select("*").whereIn("id", ids);
      const songsById = new Map(rows.map((row) => [row.id, mapSong(row)]));
      return ids.map((id) => songsById.get(id)).filter(Boolean);
    }
  };
}
