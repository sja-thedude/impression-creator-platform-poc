import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", ".open-next/**", ".wrangler/**", "public/sw.js", "next-env.d.ts"] },
  ...next,
  ...ts,
];
export default config;
