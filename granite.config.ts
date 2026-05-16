import { defineConfig } from "@apps-in-toss/web-framework/config";

export default defineConfig({
  appName: "airguide",
  brand: {
    displayName: "미세먼지가이드", // 화면에 노출될 앱의 한글 이름으로 바꿔주세요.
    primaryColor: "#81C784", // 화면에 노출될 앱의 기본 색상으로 바꿔주세요.
    icon: "https://static.toss.im/appsintoss/41671/05e746c2-432d-4c25-954a-ed89f6846d3d.png", // 화면에 노출될 앱의 아이콘 이미지 주소로 바꿔주세요.
  },
  web: {
    host: "localhost",
    port: 5173,
    commands: {
      dev: "vite dev",
      build: "vite build",
    },
  },
  permissions: [],
  outdir: "dist",
});
