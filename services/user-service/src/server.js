import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

import grpc from "@grpc/grpc-js";
import protoLoader from "@grpc/proto-loader";

import { db } from "./db.js";
import { createUserGrpcHandlers } from "./grpcHandlers.js";
import { createUserRepository } from "./userRepository.js";
import { createUserService } from "./userService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROTO_PATH = path.resolve(__dirname, "../../../protos/user.proto");

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
});
const userProto = grpc.loadPackageDefinition(packageDefinition).user;

const repository = createUserRepository(db);
const service = createUserService(repository);
const handlers = createUserGrpcHandlers(service);

const server = new grpc.Server();
server.addService(userProto.UserService.service, handlers);

const grpcAddress = process.env.GRPC_ADDRESS || "0.0.0.0:50051";

server.bindAsync(grpcAddress, grpc.ServerCredentials.createInsecure(), (error) => {
  if (error) {
    console.error(error);
    process.exit(1);
  }
  console.log(`user-service gRPC listening on ${grpcAddress}`);
});

async function shutdown(signal) {
  console.log(`user-service received ${signal}`);
  server.tryShutdown(async () => {
    await db.destroy();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
