import grpc from "@grpc/grpc-js";

function toGrpcError(error) {
  if (error.code === "NOT_FOUND") {
    return { code: grpc.status.NOT_FOUND, message: error.message };
  }
  if (error.code === "ALREADY_EXISTS") {
    return { code: grpc.status.ALREADY_EXISTS, message: error.message };
  }
  if (error.code === "INVALID_ARGUMENT") {
    return { code: grpc.status.INVALID_ARGUMENT, message: error.message };
  }
  return { code: grpc.status.INTERNAL, message: "Internal user service error" };
}

export function createUserGrpcHandlers(userService) {
  return {
    async register(call, callback) {
      try {
        const user = await userService.register(call.request);
        callback(null, { user });
      } catch (error) {
        callback(toGrpcError(error));
      }
    },

    async authenticate(call, callback) {
      try {
        const result = await userService.authenticate(call.request);
        callback(null, result);
      } catch (error) {
        callback(toGrpcError(error));
      }
    },

    async getUser(call, callback) {
      try {
        const user = await userService.getUser(call.request.id);
        callback(null, { user });
      } catch (error) {
        callback(toGrpcError(error));
      }
    }
  };
}
