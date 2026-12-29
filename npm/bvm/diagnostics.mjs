// Inspect the installed distribution without invoking the command.
import { readFileSync, realpathSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

function checkBvm() {
  const root = fileURLToPath(new URL(".", import.meta.url));
  const files = ["bin/bvm.js"];
  try {
    const meta = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
    if (meta.bin?.["bvm"]?.replace(/^\.\//, "") !== files[0]) return false;
    // The launcher loads one optional package at exactly this release.
    for (const os of ["linux", "darwin", "windows"]) {
      for (const arch of ["arm64", "x64"]) {
        if (
          meta.optionalDependencies?.[`@absolutejs/bvm-${os}-${arch}`] !==
          meta.version
        )
          return false;
      }
    }
    return files.every((file) => {
      const path = join(root, file);
      if (realpathSync(path) !== path) return false;
      const stat = statSync(path);
      return stat.isFile() && stat.size > 0;
    });
  } catch {
    return false;
  }
}

export default {
  contract: 1,
  check() {
    const ready = checkBvm();
    return [
      {
        id: "installation",
        label: "bvm installation",
        status: ready ? "ok" : "fail",
        detail: ready
          ? "Distribution files are present."
          : "Reinstall bvm to restore its launcher and support files.",
      },
    ];
  },
};
