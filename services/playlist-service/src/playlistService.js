import crypto from "node:crypto";

import { mapPlaylist, mapPlaylistSummary } from "./playlistRepository.js";

function createError(message, code) {
  const error = new Error(message);
  error.code = code;
  return error;
}

function requireValue(value, fieldName) {
  const clean = String(value ?? "").trim();
  if (!clean) {
    throw createError(`${fieldName} is required`, "INVALID_ARGUMENT");
  }
  return clean;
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

function assertOwner(playlist, userId) {
  if (!playlist) {
    throw createError("Playlist not found", "NOT_FOUND");
  }
  if (playlist.user_id !== userId) {
    throw createError("You can only manage your own playlist", "PERMISSION_DENIED");
  }
}

export function createPlaylistService(playlistRepository) {
  async function getAccessiblePlaylist(id, currentUserId) {
    const playlist = await playlistRepository.findById(requireValue(id, "playlist_id"));
    if (!playlist) {
      throw createError("Playlist not found", "NOT_FOUND");
    }
    if (!playlist.is_public && playlist.user_id !== currentUserId) {
      throw createError("This playlist is private", "PERMISSION_DENIED");
    }
    const songIds = await playlistRepository.listSongIds(playlist.id);
    return mapPlaylist(playlist, songIds);
  }

  return {
    async createPlaylist({ user_id, name, description, is_public }) {
      return playlistRepository.create({
        id: crypto.randomUUID(),
        user_id: requireValue(user_id, "user_id"),
        name: requireValue(name, "name"),
        description: description ?? "",
        is_public: Boolean(is_public)
      });
    },

    async updatePlaylist(request) {
      const id = requireValue(request.id, "playlist_id");
      const userId = requireValue(request.user_id, "user_id");
      const playlist = await playlistRepository.findById(id);
      assertOwner(playlist, userId);

      if (!request.has_name && !request.has_description && !request.has_is_public) {
        return mapPlaylistSummary(playlist);
      }

      const updated = await playlistRepository.update({
        id,
        name: request.has_name ? requireValue(request.name, "name") : undefined,
        description: request.has_description ? request.description ?? "" : undefined,
        is_public: request.has_is_public ? Boolean(request.is_public) : undefined
      });
      return updated;
    },

    async deletePlaylist({ id, user_id }) {
      const playlist = await playlistRepository.findById(requireValue(id, "playlist_id"));
      assertOwner(playlist, requireValue(user_id, "user_id"));
      return playlistRepository.delete(playlist.id);
    },

    async getPlaylist({ id, current_user_id }) {
      return getAccessiblePlaylist(id, String(current_user_id ?? "").trim());
    },

    async listMyPlaylists({ user_id }) {
      return playlistRepository.listByUserId(requireValue(user_id, "user_id"));
    },

    async listPublicPlaylists({ page, limit }) {
      const pagination = normalizePagination(page, limit);
      const [playlists, total] = await Promise.all([
        playlistRepository.listPublic(pagination),
        playlistRepository.countPublic()
      ]);
      return {
        playlists,
        page_info: pageInfo({ ...pagination, total })
      };
    },

    async addSongToPlaylist({ playlist_id, user_id, song_id }) {
      const playlist = await playlistRepository.findById(requireValue(playlist_id, "playlist_id"));
      assertOwner(playlist, requireValue(user_id, "user_id"));
      await playlistRepository.addSong({
        playlistId: playlist.id,
        songId: requireValue(song_id, "song_id")
      });
      return getAccessiblePlaylist(playlist.id, user_id);
    },

    async removeSongFromPlaylist({ playlist_id, user_id, song_id }) {
      const playlist = await playlistRepository.findById(requireValue(playlist_id, "playlist_id"));
      assertOwner(playlist, requireValue(user_id, "user_id"));
      await playlistRepository.removeSong({
        playlistId: playlist.id,
        songId: requireValue(song_id, "song_id")
      });
      return getAccessiblePlaylist(playlist.id, user_id);
    }
  };
}
