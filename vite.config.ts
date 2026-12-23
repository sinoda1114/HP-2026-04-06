import { defineConfig, type Plugin } from "vite";
import solid from "vite-plugin-solid";
import { servePages } from "./scripts/serve-pages.mjs";

const CLIENT_ENTRY = "src/entry-client.tsx";

function devPages(): Plugin {
  return {
    name: "waalsforce-dev-pages",
    configureServer(server) {
      return () => {
        server.middlewares.use(async (request, response, next) => {
          try {
            const { renderSite } = (await server.ssrLoadModule(
              "/src/entry-server.tsx",
            )) as typeof import("./src/entry-server");
            const files = renderSite({ scripts: [`/${CLIENT_ENTRY}`], styles: [] });
            const url = new URL(request.originalUrl ?? "/", "http://localhost").pathname;
            const name = url === "/" ? "index.html" : url.slice(1);
            const match = files.find(({ file }) => file === name || file === `${name}.html`);
            const page = match ?? files.find(({ file }) => file === "404.html")!;
            const isHtml = page.file.endsWith(".html");
            response.statusCode = match ? 200 : 404;
            response.setHeader("Content-Type", `text/${isHtml ? "html" : "plain"}; charset=utf-8`);
            response.end(isHtml ? await server.transformIndexHtml(url, page.body) : page.body);
          } catch (error) {
            next(error);
          }
        });
      };
    },
    configurePreviewServer(server) {
      server.middlewares.use(servePages("dist"));
    },
  };
}

export default defineConfig(({ isSsrBuild }) => ({
  appType: "custom",
  plugins: [solid({ ssr: true }), devPages()],
  build: isSsrBuild
    ? { copyPublicDir: false }
    : { manifest: true, rolldownOptions: { input: CLIENT_ENTRY } },
}));
