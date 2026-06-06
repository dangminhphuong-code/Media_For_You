import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

import grpc from "@grpc/grpc-js";
import protoLoader from "@grpc/proto-loader";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_TIMEOUT_MS = 3000;

function loadProto(relativeProtoPath, packageName) {
  const protoPath = path.resolve(__dirname, "../../../protos", relativeProtoPath);
  const packageDefinition = protoLoader.loadSync(protoPath, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
  });
  return grpc.loadPackageDefinition(packageDefinition)[packageName];
}

function createUnaryCaller(client, timeoutMs = DEFAULT_TIMEOUT_MS) {
  return function call(methodName, request, options = {}) {
    const deadline = new Date(Date.now() + (options.timeoutMs ?? timeoutMs));
    return new Promise((resolve, reject) => {
      client[methodName](request, { deadline }, (error, response) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(response);
      });
    });
  };
}

const userProto = loadProto("user.proto", "user");
const songProto = loadProto("song.proto", "song");
const playlistProto = loadProto("playlist.proto", "playlist");

const userClient = new userProto.UserService(
  process.env.USER_GRPC_URL || "localhost:50051",
  grpc.credentials.createInsecure()
);

const songClient = new songProto.SongService(
  process.env.SONG_GRPC_URL || "localhost:50052",
  grpc.credentials.createInsecure()
);

const playlistClient = new playlistProto.PlaylistService(
  process.env.PLAYLIST_GRPC_URL || "localhost:50053",
  grpc.credentials.createInsecure()
);

export const grpcClients = {
  user: {
    raw: userClient,
    call: createUnaryCaller(userClient)
  },
  song: {
    raw: songClient,
    call: createUnaryCaller(songClient)
  },
  playlist: {
    raw: playlistClient,
    call: createUnaryCaller(playlistClient)
  }
};

export { grpc };
