import { GraphQLError } from "graphql";

import { createToken } from "./auth.js";
import { grpc } from "./grpcClients.js";

function toGraphQLError(error, fallbackMessage = "Internal server error") {
  if (error.code === grpc.status.NOT_FOUND) {
    return new GraphQLError(error.details || "Resource not found", {
      extensions: { code: "NOT_FOUND" }
    });
  }
  if (error.code === grpc.status.INVALID_ARGUMENT) {
    return new GraphQLError(error.details || "Invalid argument", {
      extensions: { code: "BAD_USER_INPUT" }
    });
  }
  if (error.code === grpc.status.ALREADY_EXISTS) {
    return new GraphQLError(error.details || "Resource already exists", {
      extensions: { code: "BAD_USER_INPUT" }
    });
  }
  if (error.code === grpc.status.PERMISSION_DENIED) {
    return new GraphQLError(error.details || "Permission denied", {
      extensions: { code: "FORBIDDEN" }
    });
  }
  if (error.code === grpc.status.UNAVAILABLE) {
    return new GraphQLError("A backend service is unavailable", {
      extensions: { code: "SERVICE_UNAVAILABLE" }
    });
  }
  if (error.code === grpc.status.DEADLINE_EXCEEDED) {
    return new GraphQLError("A backend service timed out", {
      extensions: { code: "SERVICE_TIMEOUT" }
    });
  }
  return new GraphQLError(fallbackMessage, {
    extensions: { code: "INTERNAL_SERVER_ERROR" }
  });
}

function requireAuthenticated(ctx) {
  if (!ctx.currentUserId) {
    throw new GraphQLError("Authentication required", {
      extensions: { code: "UNAUTHENTICATED" }
    });
  }
  return ctx.currentUserId;
}

function mapUser(user) {
  if (!user?.id) return null;
  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    createdAt: user.created_at
  };
}

function mapSong(song) {
  if (!song?.id) return null;
  return {
    id: song.id,
    title: song.title,
    artist: song.artist,
    durationSeconds: song.duration_seconds,
    genre: song.genre,
    audioUrl: song.audio_url,
    createdAt: song.created_at
  };
}

function mapPageInfo(pageInfo) {
  return {
    page: pageInfo.page,
    limit: pageInfo.limit,
    total: pageInfo.total,
    totalPages: pageInfo.total_pages
  };
}

function mapPlaylistSummary(playlist) {
  if (!playlist?.id) return null;
  return {
    id: playlist.id,
    userId: playlist.user_id,
    name: playlist.name,
    description: playlist.description || null,
    isPublic: playlist.is_public,
    createdAt: playlist.created_at
  };
}

function mapPlaylist(playlist) {
  const summary = mapPlaylistSummary(playlist);
  if (!summary) return null;
  return {
    ...summary,
    songIds: playlist.song_ids || []
  };
}

export const resolvers = {
  Query: {
    async me(_, args, ctx) {
      if (!ctx.currentUserId) return null;
      try {
        const response = await ctx.grpc.user.call("getUser", { id: ctx.currentUserId });
        return mapUser(response.user);
      } catch (error) {
        return null;
      }
    },

    async songs(_, { page = 1, limit = 10 }, ctx) {
      try {
        const response = await ctx.grpc.song.call("listSongs", { page, limit });
        return {
          items: response.songs.map(mapSong),
          pageInfo: mapPageInfo(response.page_info)
        };
      } catch (error) {
        throw toGraphQLError(error, "Cannot load songs");
      }
    },

    async song(_, { id }, ctx) {
      try {
        const response = await ctx.grpc.song.call("getSong", { id });
        return mapSong(response.song);
      } catch (error) {
        if (error.code === grpc.status.NOT_FOUND) return null;
        throw toGraphQLError(error, "Cannot load song");
      }
    },

    async myPlaylists(_, args, ctx) {
      const userId = requireAuthenticated(ctx);
      try {
        const response = await ctx.grpc.playlist.call("listMyPlaylists", { user_id: userId });
        return response.playlists.map(mapPlaylistSummary);
      } catch (error) {
        throw toGraphQLError(error, "Cannot load my playlists");
      }
    },

    async playlist(_, { id }, ctx) {
      try {
        const response = await ctx.grpc.playlist.call("getPlaylist", {
          id,
          current_user_id: ctx.currentUserId || ""
        });
        return mapPlaylist(response.playlist);
      } catch (error) {
        if (error.code === grpc.status.NOT_FOUND) return null;
        throw toGraphQLError(error, "Cannot load playlist");
      }
    },

    async publicPlaylists(_, { page = 1, limit = 10 }, ctx) {
      try {
        const response = await ctx.grpc.playlist.call("listPublicPlaylists", { page, limit });
        return {
          items: response.playlists.map(mapPlaylistSummary),
          pageInfo: mapPageInfo(response.page_info)
        };
      } catch (error) {
        throw toGraphQLError(error, "Cannot load public playlists");
      }
    }
  },

  Mutation: {
    async register(_, { fullName, email, password }, ctx) {
      try {
        const response = await ctx.grpc.user.call("register", {
          full_name: fullName,
          email,
          password
        });
        const user = mapUser(response.user);
        return {
          user,
          token: createToken(user)
        };
      } catch (error) {
        throw toGraphQLError(error, "Cannot register");
      }
    },

    async login(_, { email, password }, ctx) {
      try {
        const response = await ctx.grpc.user.call("authenticate", { email, password });
        if (!response.success || !response.user?.id) {
          throw new GraphQLError("Invalid email or password", {
            extensions: { code: "UNAUTHENTICATED" }
          });
        }

        const user = mapUser(response.user);
        return {
          user,
          token: createToken(user)
        };
      } catch (error) {
        if (error instanceof GraphQLError) throw error;
        throw toGraphQLError(error, "Cannot login");
      }
    },

    logout() {
      return true;
    },

    async createPlaylist(_, { name, description, isPublic }, ctx) {
      const userId = requireAuthenticated(ctx);
      try {
        const response = await ctx.grpc.playlist.call("createPlaylist", {
          user_id: userId,
          name,
          description: description ?? "",
          is_public: isPublic
        });
        return mapPlaylistSummary(response.playlist);
      } catch (error) {
        throw toGraphQLError(error, "Cannot create playlist");
      }
    },

    async updatePlaylist(_, args, ctx) {
      const userId = requireAuthenticated(ctx);
      try {
        const response = await ctx.grpc.playlist.call("updatePlaylist", {
          id: args.id,
          user_id: userId,
          name: args.name ?? "",
          description: args.description ?? "",
          is_public: args.isPublic ?? false,
          has_name: args.name !== undefined,
          has_description: args.description !== undefined,
          has_is_public: args.isPublic !== undefined
        });
        return mapPlaylistSummary(response.playlist);
      } catch (error) {
        throw toGraphQLError(error, "Cannot update playlist");
      }
    },

    async deletePlaylist(_, { id }, ctx) {
      const userId = requireAuthenticated(ctx);
      try {
        const response = await ctx.grpc.playlist.call("deletePlaylist", {
          id,
          user_id: userId
        });
        return response.success;
      } catch (error) {
        throw toGraphQLError(error, "Cannot delete playlist");
      }
    },

    async addSongToPlaylist(_, { playlistId, songId }, ctx) {
      const userId = requireAuthenticated(ctx);
      try {
        await ctx.grpc.song.call("getSong", { id: songId });
        const response = await ctx.grpc.playlist.call("addSongToPlaylist", {
          playlist_id: playlistId,
          user_id: userId,
          song_id: songId
        });
        return mapPlaylist(response.playlist);
      } catch (error) {
        throw toGraphQLError(error, "Cannot add song to playlist");
      }
    },

    async removeSongFromPlaylist(_, { playlistId, songId }, ctx) {
      const userId = requireAuthenticated(ctx);
      try {
        const response = await ctx.grpc.playlist.call("removeSongFromPlaylist", {
          playlist_id: playlistId,
          user_id: userId,
          song_id: songId
        });
        return mapPlaylist(response.playlist);
      } catch (error) {
        throw toGraphQLError(error, "Cannot remove song from playlist");
      }
    }
  },

  Playlist: {
    async songs(parent, args, ctx) {
      if (!parent.songIds?.length) return [];
      try {
        const response = await ctx.grpc.song.call("batchGetSongs", { ids: parent.songIds });
        return response.songs.map(mapSong);
      } catch (error) {
        throw toGraphQLError(error, "Cannot load playlist songs");
      }
    }
  }
};
