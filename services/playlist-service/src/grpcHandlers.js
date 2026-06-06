import grpc from "@grpc/grpc-js";

function toGrpcError(error) {
  if (error.code === "NOT_FOUND") {
    return { code: grpc.status.NOT_FOUND, message: error.message };
  }
  if (error.code === "INVALID_ARGUMENT") {
    return { code: grpc.status.INVALID_ARGUMENT, message: error.message };
  }
  if (error.code === "PERMISSION_DENIED") {
    return { code: grpc.status.PERMISSION_DENIED, message: error.message };
  }
  return { code: grpc.status.INTERNAL, message: "Internal playlist service error" };
}

export function createPlaylistGrpcHandlers(playlistService) {
  return {
    async createPlaylist(call, callback) {
      try {
        const playlist = await playlistService.createPlaylist(call.request);
        callback(null, { playlist });
      } catch (error) {
        callback(toGrpcError(error));
      }
    },

    async updatePlaylist(call, callback) {
      try {
        const playlist = await playlistService.updatePlaylist(call.request);
        callback(null, { playlist });
      } catch (error) {
        callback(toGrpcError(error));
      }
    },

    async deletePlaylist(call, callback) {
      try {
        const success = await playlistService.deletePlaylist(call.request);
        callback(null, { success });
      } catch (error) {
        callback(toGrpcError(error));
      }
    },

    async getPlaylist(call, callback) {
      try {
        const playlist = await playlistService.getPlaylist(call.request);
        callback(null, { playlist });
      } catch (error) {
        callback(toGrpcError(error));
      }
    },

    async listMyPlaylists(call, callback) {
      try {
        const playlists = await playlistService.listMyPlaylists(call.request);
        callback(null, { playlists });
      } catch (error) {
        callback(toGrpcError(error));
      }
    },

    async listPublicPlaylists(call, callback) {
      try {
        const result = await playlistService.listPublicPlaylists(call.request);
        callback(null, result);
      } catch (error) {
        callback(toGrpcError(error));
      }
    },

    async addSongToPlaylist(call, callback) {
      try {
        const playlist = await playlistService.addSongToPlaylist(call.request);
        callback(null, { playlist });
      } catch (error) {
        callback(toGrpcError(error));
      }
    },

    async removeSongFromPlaylist(call, callback) {
      try {
        const playlist = await playlistService.removeSongFromPlaylist(call.request);
        callback(null, { playlist });
      } catch (error) {
        callback(toGrpcError(error));
      }
    }
  };
}
