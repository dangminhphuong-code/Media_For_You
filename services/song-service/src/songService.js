function createError(message, code) {
  const error = new Error(message);
  error.code = code;
  return error;
}

function normalizePagination(page, limit) {
  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 50);
  return {
    page: safePage,
    limit: safeLimit,
    offset: (safePage - 1) * safeLimit
  };
}

function pageInfo({ page, limit, total }) {
  return {
    page,
    limit,
    total,
    total_pages: Math.max(Math.ceil(total / limit), 1)
  };
}

export function createSongService(songRepository) {
  return {
    async getSong(id) {
      const song = await songRepository.findById(String(id ?? "").trim());
      if (!song) {
        throw createError("Song not found", "NOT_FOUND");
      }
      return song;
    },

    async listSongs({ page, limit }) {
      const pagination = normalizePagination(page, limit);
      const [songs, total] = await Promise.all([
        songRepository.findAll(pagination),
        songRepository.countAll()
      ]);

      return {
        songs,
        page_info: pageInfo({ ...pagination, total })
      };
    },

    async batchGetSongs(ids) {
      return songRepository.findByIds(ids ?? []);
    }
  };
}
