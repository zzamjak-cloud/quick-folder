import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import pkg from './package.json';

// pdf.js가 런타임에 fetch하는 데이터(CMap·표준 폰트·wasm 디코더·ICC)를 `pdfjs-assets/`로 제공한다.
// 비임베드 CJK 폰트(예: KSC-EUC-H 인코딩 한글 고지서)는 CMap이 없으면 글자가 전혀 그려지지 않는다.
const PDFJS_ASSET_DIRS = ['cmaps', 'standard_fonts', 'wasm', 'iccs'];
const PDFJS_ASSET_PREFIX = 'pdfjs-assets';

function pdfjsAssetsPlugin(): Plugin {
  const pdfjsRoot = path.resolve(__dirname, 'node_modules/pdfjs-dist');
  return {
    name: 'quickfolder-pdfjs-assets',
    configureServer(server) {
      server.middlewares.use(`/${PDFJS_ASSET_PREFIX}/`, (req, res, next) => {
        const rel = decodeURIComponent((req.url ?? '').split('?')[0]).replace(/^\/+/, '');
        const [dir] = rel.split('/');
        const filePath = path.resolve(pdfjsRoot, rel);
        if (!PDFJS_ASSET_DIRS.includes(dir) || !filePath.startsWith(pdfjsRoot + path.sep) || !fs.existsSync(filePath)) {
          next();
          return;
        }
        res.setHeader('Content-Type', filePath.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream');
        fs.createReadStream(filePath).pipe(res);
      });
    },
    generateBundle() {
      for (const dir of PDFJS_ASSET_DIRS) {
        const srcDir = path.join(pdfjsRoot, dir);
        if (!fs.existsSync(srcDir)) continue;
        for (const name of fs.readdirSync(srcDir)) {
          this.emitFile({
            type: 'asset',
            fileName: `${PDFJS_ASSET_PREFIX}/${dir}/${name}`,
            source: fs.readFileSync(path.join(srcDir, name)),
          });
        }
      }
    },
  };
}

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  base: './',
  server: {
    port: 3000,
    host: '0.0.0.0',
    strictPort: true,
    watch: {
      // Cargo 워크스페이스 전환으로 빌드 산출물이 리포지토리 루트 target/ 으로 왔다.
      // 감시 대상에 두면 cargo 빌드마다 tauri-codegen-assets 변경을 잡아 페이지가 리로드된다.
      ignored: ['**/target/**', '**/src-tauri/target/**'],
    },
  },
  plugins: [
    tailwindcss(),
    react(),
    pdfjsAssetsPlugin(),
  ],
  resolve: {
    alias: [
      { find: '@', replacement: path.resolve(__dirname, '.') },
      { find: /^three$/, replacement: 'three/src/Three.js' },
    ],
  },
  clearScreen: false,
  envPrefix: ['VITE_', 'TAURI_'],
  build: {
    target: ['es2021', 'chrome100', 'safari13'],
    minify: !process.env.TAURI_DEBUG ? 'esbuild' : false,
    sourcemap: !!process.env.TAURI_DEBUG,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          const normalized = id.split(path.sep).join('/');

          // three는 반드시 단일 청크로 유지한다.
          // src/renderers 등을 별도 청크로 쪼개면 three 내부 순환 참조 때문에
          // 청크 그래프에 사이클이 생겨 프로덕션 빌드에서만
          // "Cannot access 'X' before initialization" TDZ 오류로 3D 미리보기가 죽는다(회귀 주의).
          if (normalized.includes('/node_modules/three/')) return 'vendor-three';
          if (normalized.includes('/node_modules/pdfjs-dist/')) return 'vendor-pdfjs';
          if (
            normalized.includes('/node_modules/@tiptap/')
            || normalized.includes('/node_modules/prosemirror-')
            || normalized.includes('/node_modules/orderedmap/')
          ) {
            return 'vendor-tiptap';
          }
          if (
            normalized.includes('/node_modules/marked/')
            || normalized.includes('/node_modules/turndown/')
          ) {
            return 'vendor-markdown';
          }
          if (normalized.includes('/node_modules/highlight.js/')) return 'vendor-highlight';
          if (
            normalized.includes('/node_modules/react/')
            || normalized.includes('/node_modules/react-dom/')
            || normalized.includes('/node_modules/scheduler/')
          ) {
            return 'vendor-react';
          }
          if (normalized.includes('/node_modules/@tauri-apps/')) return 'vendor-tauri';
          if (
            normalized.includes('/node_modules/lucide-react/')
            || normalized.includes('/node_modules/@dnd-kit/')
            || normalized.includes('/node_modules/uuid/')
          ) {
            return 'vendor-ui';
          }

          return undefined;
        },
      },
    },
  },
});
