import { createServer } from "../../server";
import { Handler } from "@netlify/functions";

const app = createServer();

export const handler: Handler = async (event, context) => {
  // Reconstruct the request path
  const path = event.rawPath || event.path || "/";
  const method = event.requestContext?.http?.method || event.httpMethod || "GET";

  // Create a mock request and response
  const mockRequest = {
    ...event,
    url: path,
    path: path,
    method: method,
    headers: event.headers || {},
    body: event.body,
    query: event.queryStringParameters || {},
  };

  return new Promise((resolve) => {
    // Handle the request through Express
    const req = mockRequest as any;
    const res = {
      statusCode: 200,
      headers: {} as Record<string, string>,
      body: "",
      setStatusCode: function (code: number) {
        this.statusCode = code;
      },
      setHeader: function (key: string, value: string) {
        this.headers[key] = value;
      },
      json: function (data: any) {
        this.setHeader("Content-Type", "application/json");
        this.body = JSON.stringify(data);
        resolve({
          statusCode: this.statusCode,
          headers: this.headers,
          body: this.body,
        });
      },
      end: function (data: string = "") {
        if (data) this.body = data;
        resolve({
          statusCode: this.statusCode,
          headers: this.headers,
          body: this.body,
        });
      },
    } as any;

    // Handle core HTTP methods
    const originalJson = res.json;
    res.json = function (data: any) {
      res.setHeader("Content-Type", "application/json");
      res.body = JSON.stringify(data);
      return resolve({
        statusCode: this.statusCode,
        headers: this.headers,
        body: this.body,
      });
    };

    // Call the appropriate method on the app
    const methodName = method.toLowerCase();
    if (typeof (app as any)[methodName] === "function") {
      (app as any)[methodName](path, (err: any, request: any, response: any) => {
        if (err) {
          return resolve({
            statusCode: 500,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ error: "Internal Server Error" }),
          });
        }
      });
    }
  });
};
