import { execFileSync } from "node:child_process";

export default function buildSite(): void {
  execFileSync("npm", ["run", "build"], { stdio: ["ignore", "ignore", "inherit"] });
}
