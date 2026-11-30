import process from "node:process";

process.env.NODE_ENV = "production";
await import("./index.js");
