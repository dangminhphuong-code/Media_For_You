import "dotenv/config";

import http from "node:http";

import { ApolloServer } from "@apollo/server";
import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer";
import { expressMiddleware } from "@as-integrations/express5";
import cors from "cors";
import express from "express";

import { getCurrentUserId } from "./auth.js";
import { grpcClients } from "./grpcClients.js";
import { resolvers } from "./resolvers.js";
import { typeDefs } from "./schema.js";

const PORT = Number(process.env.PORT || 23061);

const app = express();
const httpServer = http.createServer(app);

const server = new ApolloServer({
  typeDefs,
  resolvers,
  plugins: [ApolloServerPluginDrainHttpServer({ httpServer })]
});

await server.start();

app.use(
  "/graphql",
  cors(),
  express.json(),
  expressMiddleware(server, {
    context: async ({ req }) => ({
      grpc: grpcClients,
      currentUserId: getCurrentUserId(req)
    })
  })
);

await new Promise((resolve) => {
  httpServer.listen(PORT, resolve);
});

console.log(`GraphQL server listening at http://localhost:${PORT}/graphql`);
