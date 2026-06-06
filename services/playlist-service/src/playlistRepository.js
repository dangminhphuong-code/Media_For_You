const PLAYLISTS = "playlists";
const PLAYLIST_SONG = "playlist_song";

export function mapPlaylistSummary(row) {
  if (!row) return null;
  return {
    id: row.id,
    user_id: row.user_id,
    name: row.name,
    description: row.description ?? "",
    is_public: Boolean(row.is_public),
    created_at: new Date(row.created_at).toISOString()
  };
}

export function mapPlaylist(row, songIds = []) {
  const summary = mapPlaylistSummary(row);
  if (!summary) return null;
  return {
    ...summary,
    song_ids: songIds
  };
}

export function createPlaylistRepository(db) {
  return {
    async create({ id, user_id, name, description, is_public }) {
      const [row] = await db(PLAYLISTS)
        .insert({ id, user_id, name, description, is_public })
        .returning("*");
      return mapPlaylistSummary(row);
    },

    async update({ id, name, description, is_public }) {
      const changes = {};
      if (name !== undefined) changes.name = name;
      if (description !== undefined) changes.description = description;
      if (is_public !== undefined) changes.is_public = is_public;

      const [row] = await db(PLAYLISTS).where({ id }).update(changes).returning("*");
      return mapPlaylistSummary(row);
    },

    async delete(id) {
      const deleted = await db(PLAYLISTS).where({ id }).del();
      return deleted > 0;
    },

    async findById(id) {
      return db(PLAYLISTS).select("*").where({ id }).first();
    },

    async listByUserId(userId) {
      const rows = await db(PLAYLISTS)
        .select("*")
        .where({ user_id: userId })
        .orderBy("created_at", "desc");
      return rows.map(mapPlaylistSummary);
    },

    async listPublic({ limit, offset }) {
      const rows = await db(PLAYLISTS)
        .select("*")
        .where({ is_public: true })
        .orderBy("created_at", "desc")
        .limit(limit)
        .offset(offset);
      return rows.map(mapPlaylistSummary);
    },

    async countPublic() {
      const row = await db(PLAYLISTS).where({ is_public: true }).count({ count: "*" }).first();
      return Number(row?.count ?? 0);
    },

    async listSongIds(playlistId) {
      const rows = await db(PLAYLIST_SONG)
        .select("song_id")
        .where({ playlist_id: playlistId })
        .orderBy("order_number", "asc");
      return rows.map((row) => row.song_id);
    },

    async addSong({ playlistId, songId }) {
      return db.transaction(async (trx) => {
        const existing = await trx(PLAYLIST_SONG)
          .where({ playlist_id: playlistId, song_id: songId })
          .first();
        if (existing) return;

        const maxOrder = await trx(PLAYLIST_SONG)
          .where({ playlist_id: playlistId })
          .max({ max: "order_number" })
          .first();
        await trx(PLAYLIST_SONG).insert({
          playlist_id: playlistId,
          song_id: songId,
          order_number: Number(maxOrder?.max ?? 0) + 1
        });
      });
    },

    async removeSong({ playlistId, songId }) {
      await db(PLAYLIST_SONG)
        .where({ playlist_id: playlistId, song_id: songId })
        .del();
    }
  };
}
