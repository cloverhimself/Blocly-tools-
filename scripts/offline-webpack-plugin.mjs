/** Record Webpack's chunks for the two selected tools and their lazy dependencies. */
export class OfflineWebpackPlugin {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap("BToolsOffline", (compilation) => {
      compilation.hooks.processAssets.tap(
        { name: "BToolsOffline", stage: compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_REPORT },
        () => {
          const matchingTool = (request, name) =>
            typeof request === "string" && new RegExp("/" + name + "(?:\\.[a-z]+)?$").test(request);
          const files = new Set();
          const visited = new Set();
          const include = (file) => {
            if (/^static\/.+\.(?:m?js|css|wasm|woff2?)$/.test(file)) files.add(encodeURI("/_next/" + file));
          };
          // Vercel's Next adapter can relocate the prerendered HTML before the
          // build command returns. Read the actual initial entrypoints instead.
          for (const name of ["app/layout", "app/offline/page", "app/tools/[slug]/page"]) {
            const entry = compilation.entrypoints.get(name);
            if (!entry) throw new Error("BTools offline: no client entrypoint for " + name);
            for (const file of entry.getFiles()) include(file);
          }
          const fromGroup = (group) => {
            if (visited.has(group)) return;
            visited.add(group);
            for (const chunk of group.chunks) {
              for (const file of [...chunk.files, ...chunk.auxiliaryFiles]) {
                include(file);
              }
            }
            for (const child of group.getChildren()) fromGroup(child);
            for (const entry of group.asyncEntrypointsIterable) fromGroup(entry);
          };
          for (const tool of ["ImageResizeTool", "MergePdfTool"]) {
            const groups = [...compilation.chunkGroups].filter((group) =>
              group.origins.some(({ request }) => matchingTool(request, tool))
            );
            if (!groups.length) throw new Error("BTools offline: no client chunk found for " + tool);
            for (const group of groups) fromGroup(group);
          }
          // Stored outside static/, used only by the postbuild inventory script.
          compilation.emitAsset(
            "btools-offline-webpack.json",
            new compiler.webpack.sources.RawSource(JSON.stringify([...files].sort())),
          );
        },
      );
    });
  }
}
