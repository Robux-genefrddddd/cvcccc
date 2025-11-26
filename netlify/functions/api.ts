import serverless from "serverless-http";
import { createServer } from "../../server";

const app = createServer();

// Export the serverless handler for Netlify Functions
export const handler = serverless(app);
