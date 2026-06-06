import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

import grpc from "@grpc/grpc-js";
import protoLoader from "@grpc/proto-loader";

import { db } from "./db.js";
import { createPlaylistGrpcHandlers } from "./grpcHandlers.js";
import { createPlaylistRepository } from "./playlistRepository.js";
import { createPlaylistService } from "./playlistService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROTO_PATH = path.resolve(__dirname, "../../../protos/playlist.proto");

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
});
const playlistProto = grpc.loadPackageDefinition(packageDefinition).playlist;

const repository = createPlaylistRepository(db);
const service = createPlaylistService(repository);
const handlers = createPlaylistGrpcHandlers(service);

const server = new grpc.Server();
server.addService(playlistProto.PlaylistService.service, handlers);

const grpcAddress = process.env.GRPC_ADDRESS || "0.0.0.0:50053";

server.bindAsync(grpcAddress, grpc.ServerCredentials.createInsecure(), (error) => {
  if (error) {
    console.error(error);
    process.exit(1);
  }
  console.log(`playlist-service gRPC listening on ${grpcAddress}`);
});

async function shutdown(signal) {
  console.log(`playlist-service received ${signal}`);
  server.tryShutdown(async () => {
    await db.destroy();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
