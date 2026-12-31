// Copies the Supabase library and the site's own fonts next to the app's page.
const fs = require("fs");
const path = require("path");
const out = path.join(__dirname, "web", "vendor");
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(__dirname, "node_modules/@supabase/supabase-js/dist/umd/supabase.js"), path.join(out, "supabase.js"));
for (const font of ["rozha-one-latin", "shrikhand-latin", "baloo-2-latin", "kalam-400-latin"]) {
  fs.copyFileSync(path.join(__dirname, "../app/fonts", `${font}.woff2`), path.join(out, `${font}.woff2`));
}
