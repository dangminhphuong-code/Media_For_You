import grpc from "@grpc/grpc-js";

function toGrpcError(error) {
  if (error.code === "NOT_FOUND") {
    return { code: grpc.status.NOT_FOUND, message: error.message };
  }
  if (error.code === "INVALID_ARGUMENT") {
    return { code: grpc.status.INVALID_ARGUMENT, message: error.message };
  }
  return { code: grpc.status.INTERNAL, message: "Internal song service error" };
}

export function createSongGrpcHandlers(songService) {
  return {
    async getSong(call, callback) {
      try {
        const song = await songService.getSong(call.request.id);
        callback(null, { song });
      } catch (error) {
        callback(toGrpcError(error));
      }
    },

    async listSongs(call, callback) {
      try {
        const result = await songService.listSongs(call.request);
        callback(null, result);
      } catch (error) {
        callback(toGrpcError(error));
      }
    },

    async batchGetSongs(call, callback) {
      try {
        const songs = await songService.batchGetSongs(call.request.ids);
        callback(null, { songs });
      } catch (error) {
        callback(toGrpcError(error));
      }
    }
  };
}
