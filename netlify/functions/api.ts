import serverless from "serverless-http";
import { createServer } from "../../server";

let app: any;

try {
  app = createServer();
} catch (error) {
  console.error("Failed to create server:", error);
  throw error;
}

// Export the serverless handler for Netlify Functions
export const handler = serverless(app, {
  basePath: "/api",
});
