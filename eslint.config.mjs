import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";

const config = [...next, ...ts, {
    // Each showcase has its own root layout, so links between sites must load a new document. <Link> cannot do that.
    rules: { "@next/next/no-html-link-for-pages": "off" },
  }, { ignores: [".next/**", "next-env.d.ts"] }];
export default config;
