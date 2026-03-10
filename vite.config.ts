import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    extensions: [".js", ".jsx", ".ts", ".tsx", ".json"],
    alias: {
      "vaul@1.1.2": "vaul",
      "sonner@2.0.3": "sonner",
      "recharts@2.15.2": "recharts",
      "react-resizable-panels@2.1.7": "react-resizable-panels",
      "react-hook-form@7.55.0": "react-hook-form",
      "react-day-picker@8.10.1": "react-day-picker",
      "next-themes@0.4.6": "next-themes",
      "lucide-react@0.487.0": "lucide-react",
      "input-otp@1.4.2": "input-otp",
      "figma:asset/fc9cc643bb9f1510ba1d5a80eb9a6b134c0a0e18.png": path.resolve(
        __dirname,
        "./src/assets/fc9cc643bb9f1510ba1d5a80eb9a6b134c0a0e18.png"
      ),
      "figma:asset/ec85edda93ea5bffe09a47c5077f7379da6d4eae.png": path.resolve(
        __dirname,
        "./src/assets/ec85edda93ea5bffe09a47c5077f7379da6d4eae.png"
      ),
      "figma:asset/e988e6ef720aa675113d122b1059a42df6b88463.png": path.resolve(
        __dirname,
        "./src/assets/e988e6ef720aa675113d122b1059a42df6b88463.png"
      ),
      "figma:asset/d8dc5c7e1e2b6c855552ce81d39ae1c3f18ba3fc.png": path.resolve(
        __dirname,
        "./src/assets/d8dc5c7e1e2b6c855552ce81d39ae1c3f18ba3fc.png"
      ),
      "figma:asset/d432f5ead164f52b3320f2dfe766674cf0c4a719.png": path.resolve(
        __dirname,
        "./src/assets/d432f5ead164f52b3320f2dfe766674cf0c4a719.png"
      ),
      "figma:asset/cfed9354d68dedcb9dc16a08091ed1b4eb0bbfe0.png": path.resolve(
        __dirname,
        "./src/assets/cfed9354d68dedcb9dc16a08091ed1b4eb0bbfe0.png"
      ),
      "figma:asset/cb9569400c0494b8fd0d0f1e0ecf579c73d83403.png": path.resolve(
        __dirname,
        "./src/assets/cb9569400c0494b8fd0d0f1e0ecf579c73d83403.png"
      ),
      "figma:asset/ca811b7858510256e02a5e120d69b1d468601483.png": path.resolve(
        __dirname,
        "./src/assets/ca811b7858510256e02a5e120d69b1d468601483.png"
      ),
      "figma:asset/c62127e23355a0e00f108e2e067a2250d2179bcc.png": path.resolve(
        __dirname,
        "./src/assets/c62127e23355a0e00f108e2e067a2250d2179bcc.png"
      ),
      "figma:asset/b48dc9dae8251da39d04570ca73ab59b1bf26ca2.png": path.resolve(
        __dirname,
        "./src/assets/b48dc9dae8251da39d04570ca73ab59b1bf26ca2.png"
      ),
      "figma:asset/b18b361750d5dd1505e2a64d8ee57e4fa0bbd0d8.png": path.resolve(
        __dirname,
        "./src/assets/b18b361750d5dd1505e2a64d8ee57e4fa0bbd0d8.png"
      ),
      "figma:asset/77dec9429d4438076cb1e8880590724f877d8cee.png": path.resolve(
        __dirname,
        "./src/assets/77dec9429d4438076cb1e8880590724f877d8cee.png"
      ),
      "figma:asset/55e5d433ed31bcaf044af762b47936b376d733ce.png": path.resolve(
        __dirname,
        "./src/assets/55e5d433ed31bcaf044af762b47936b376d733ce.png"
      ),
      "figma:asset/487dda3f5a6033fc8e355137e4b2952db33048aa.png": path.resolve(
        __dirname,
        "./src/assets/487dda3f5a6033fc8e355137e4b2952db33048aa.png"
      ),
      "figma:asset/27ec9d62b756395f7265e2764fb5968eebf59643.png": path.resolve(
        __dirname,
        "./src/assets/27ec9d62b756395f7265e2764fb5968eebf59643.png"
      ),
      "figma:asset/1af2086220affecd5f498aeca93f64918a91bf86.png": path.resolve(
        __dirname,
        "./src/assets/1af2086220affecd5f498aeca93f64918a91bf86.png"
      ),
      "figma:asset/12cebd505d2c0ec2878e30ff5bc3d3771e6d32cd.png": path.resolve(
        __dirname,
        "./src/assets/12cebd505d2c0ec2878e30ff5bc3d3771e6d32cd.png"
      ),
      "figma:asset/067b2d2e449ff0ff283719b8551f49ad57291aa2.png": path.resolve(
        __dirname,
        "./src/assets/067b2d2e449ff0ff283719b8551f49ad57291aa2.png"
      ),
      "figma:asset/053db1871a89cd1c2dcd9f3d15fb6466c63c3e4f.png": path.resolve(
        __dirname,
        "./src/assets/053db1871a89cd1c2dcd9f3d15fb6466c63c3e4f.png"
      ),
      "embla-carousel-react@8.6.0": "embla-carousel-react",
      "cmdk@1.1.1": "cmdk",
      "class-variance-authority@0.7.1": "class-variance-authority",
      "@radix-ui/react-tooltip@1.1.8": "@radix-ui/react-tooltip",
      "@radix-ui/react-toggle@1.1.2": "@radix-ui/react-toggle",
      "@radix-ui/react-toggle-group@1.1.2": "@radix-ui/react-toggle-group",
      "@radix-ui/react-tabs@1.1.3": "@radix-ui/react-tabs",
      "@radix-ui/react-switch@1.1.3": "@radix-ui/react-switch",
      "@radix-ui/react-slot@1.1.2": "@radix-ui/react-slot",
      "@radix-ui/react-slider@1.2.3": "@radix-ui/react-slider",
      "@radix-ui/react-separator@1.1.2": "@radix-ui/react-separator",
      "@radix-ui/react-select@2.1.6": "@radix-ui/react-select",
      "@radix-ui/react-scroll-area@1.2.3": "@radix-ui/react-scroll-area",
      "@radix-ui/react-radio-group@1.2.3": "@radix-ui/react-radio-group",
      "@radix-ui/react-progress@1.1.2": "@radix-ui/react-progress",
      "@radix-ui/react-popover@1.1.6": "@radix-ui/react-popover",
      "@radix-ui/react-navigation-menu@1.2.5":
        "@radix-ui/react-navigation-menu",
      "@radix-ui/react-menubar@1.1.6": "@radix-ui/react-menubar",
      "@radix-ui/react-label@2.1.2": "@radix-ui/react-label",
      "@radix-ui/react-hover-card@1.1.6": "@radix-ui/react-hover-card",
      "@radix-ui/react-dropdown-menu@2.1.6": "@radix-ui/react-dropdown-menu",
      "@radix-ui/react-dialog@1.1.6": "@radix-ui/react-dialog",
      "@radix-ui/react-context-menu@2.2.6": "@radix-ui/react-context-menu",
      "@radix-ui/react-collapsible@1.1.3": "@radix-ui/react-collapsible",
      "@radix-ui/react-checkbox@1.1.4": "@radix-ui/react-checkbox",
      "@radix-ui/react-avatar@1.1.3": "@radix-ui/react-avatar",
      "@radix-ui/react-aspect-ratio@1.1.2": "@radix-ui/react-aspect-ratio",
      "@radix-ui/react-alert-dialog@1.1.6": "@radix-ui/react-alert-dialog",
      "@radix-ui/react-accordion@1.2.3": "@radix-ui/react-accordion",
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    target: "esnext",
    outDir: "build",
  },
  server: {
    port: 3000,
    open: true,
  },
});
