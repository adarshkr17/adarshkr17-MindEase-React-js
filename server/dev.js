import { spawn } from "node:child_process";
import process from "node:process";

const children = [
  spawn(process.execPath, ["--env-file=.env.local", "server/index.js"], { stdio: "inherit" }),
  spawn(process.execPath, ["node_modules/vite/bin/vite.js", "--host", "0.0.0.0"], { stdio: "inherit" }),
];
const stop = () => { for (const child of children) child.kill(); process.exit(0); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
