import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

import grpc from "@grpc/grpc-js";
import protoLoader from "@grpc/proto-loader";

import { db } from "./db.js";
import { createSongGrpcHandlers } from "./grpcHandlers.js";
import { createSongRepository } from "./songRepository.js";
import { createSongService } from "./songService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROTO_PATH = path.resolve(__dirname, "../../../protos/song.proto");

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
});
const songProto = grpc.loadPackageDefinition(packageDefinition).song;

const repository = createSongRepository(db);
const service = createSongService(repository);
const handlers = createSongGrpcHandlers(service);

const server = new grpc.Server();
server.addService(songProto.SongService.service, handlers);

const grpcAddress = process.env.GRPC_ADDRESS || "0.0.0.0:50052";

server.bindAsync(grpcAddress, grpc.ServerCredentials.createInsecure(), (error) => {
  if (error) {
    console.error(error);
    process.exit(1);
  }
  console.log(`song-service gRPC listening on ${grpcAddress}`);
});

async function shutdown(signal) {
  console.log(`song-service received ${signal}`);
  server.tryShutdown(async () => {
    await db.destroy();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
