import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ConfigWorkbench } from './components/ConfigWorkbench';
import { DeployGuide } from './components/DeployGuide';
import { FeatureMatrix } from './components/FeatureMatrix';
import { ScriptInspector } from './components/ScriptInspector';
import { TopBar } from './components/TopBar';
import { DEFAULT_CONFIG, REPO_FEATURES } from './data/repoFeatures';
import { DeployConfig, RepoSource } from './types/deploy';
import {
  generateGitHubActionsWorkflow,
  generateGitHubRepoReadme,
  generateUnifiedDeployScript,
} from './utils/scriptGenerator';
import { createZipBlob, ZipEntryInput } from './utils/zipBuilder';

function triggerDownloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function downloadTextFile(filename: string, content: string) {
  triggerDownloadBlob(filename, new Blob([content], { type: 'text/plain;charset=utf-8' }));
}

async function renderMobiusPngBytes(invert: boolean): Promise<Uint8Array | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(null);
        return;
      }
      if (invert) {
        ctx.filter = 'invert(1)';
      }
      ctx.drawImage(img, 0, 0, 512, 512);
      canvas.toBlob(async (blob) => {
        if (!blob) {
          resolve(null);
          return;
        }
        const buffer = await blob.arrayBuffer();
        resolve(new Uint8Array(buffer));
      }, 'image/png');
    };
    img.onerror = () => resolve(null);
    img.src = '/src/assets/images/mobius_bw_light_1796227021444.jpg';
  });
}

export default function App() {
  const [config, setConfig] = useState<DeployConfig>(DEFAULT_CONFIG);
  const [selectedIconId, setSelectedIconId] = useState<'dark-launcher' | 'light-emblem'>('dark-launcher');
  const [isDark, setIsDark] = useState(false);
  const [heroIconFailed, setHeroIconFailed] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  const handlePatchConfig = (patch: Partial<DeployConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleToggleFeature = (id: string) => {
    setConfig((prev) => {
      const exists = prev.enabledFeatures.includes(id);
      return {
        ...prev,
        enabledFeatures: exists
          ? prev.enabledFeatures.filter((item) => item !== id)
          : [...prev.enabledFeatures, id],
      };
    });
  };

  const handleSelectAllRepo = (repo: RepoSource, enable: boolean) => {
    const repoIds = REPO_FEATURES.filter((f) => f.repo === repo).map((f) => f.id);
    setConfig((prev) => {
      const remaining = prev.enabledFeatures.filter((id) => !repoIds.includes(id));
      return {
        ...prev,
        enabledFeatures: enable ? [...remaining, ...repoIds] : remaining,
      };
    });
  };

  const handleToggleMcp = (id: string) => {
    setConfig((prev) => {
      const exists = prev.enabledMcpPresets.includes(id);
      return {
        ...prev,
        enabledMcpPresets: exists
          ? prev.enabledMcpPresets.filter((item) => item !== id)
          : [...prev.enabledMcpPresets, id],
      };
    });
  };

  const applyQuickProfile = (profile: 'termux-fusion' | 'release-bridge' | 'adb-push' | 'ci-cloud') => {
    if (profile === 'termux-fusion') {
      setConfig((prev) => ({
        ...prev,
        mode: 'termux',
        strategy: 'source-fusion',
        baseRepo: 'miaowunya-base',
        mirror: 'ghfast',
        buildVariant: 'release',
      }));
    } else if (profile === 'release-bridge') {
      setConfig((prev) => ({
        ...prev,
        mode: 'termux',
        strategy: 'release-bridge',
        mirror: 'ghfast',
      }));
    } else if (profile === 'adb-push') {
      setConfig((prev) => ({
        ...prev,
        mode: 'adb',
        strategy: 'source-fusion',
        mirror: 'china-all',
        buildVariant: 'release',
      }));
    } else {
      setConfig((prev) => ({
        ...prev,
        mode: 'ci',
        strategy: 'source-fusion',
        mirror: 'direct',
        buildVariant: 'release',
      }));
    }
  };

  const handleDownloadScript = () => {
    downloadTextFile('deploy-mobius-unified.sh', generateUnifiedDeployScript(config));
  };

  const handleDownloadWorkflow = () => {
    downloadTextFile('build-mobius-unified.yml', generateGitHubActionsWorkflow(config));
  };

  const handleDownloadGitHubBundle = async () => {
    const iconBytes = await renderMobiusPngBytes(selectedIconId === 'dark-launcher');
    const entries: ZipEntryInput[] = [
      {
        name: '.github/workflows/build-mobius-unified.yml',
        data: generateGitHubActionsWorkflow(config),
      },
      {
        name: 'deploy-mobius-unified.sh',
        data: generateUnifiedDeployScript(config),
      },
      {
        name: 'README.md',
        data: generateGitHubRepoReadme(config),
      },
    ];
    if (iconBytes) {
      entries.push({
        name: 'mobius-icon.png',
        data: iconBytes,
      });
    }
    const zipBlob = createZipBlob(entries);
    triggerDownloadBlob('mobius-github-apk-builder.zip', zipBlob);
  };

  const activePreset =
    config.mode === 'ci'
      ? 'ci-cloud'
      : config.mode === 'adb'
        ? 'adb-push'
        : config.strategy === 'release-bridge'
          ? 'release-bridge'
          : 'termux-fusion';

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <TopBar onDownloadScript={handleDownloadScript} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10 space-y-12">
        {/* Hero & Workspace Mode Toolbar */}
        <section className="space-y-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-5 max-w-3xl">
              <div className="hidden sm:block h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900">
                {heroIconFailed ? (
                  <div className="flex h-full w-full items-center justify-center font-mono text-2xl text-slate-100">
                    ∞
                  </div>
                ) : (
                  <img
                    src="/src/assets/images/mobius_bw_light_1796227021444.jpg"
                    alt="莫比乌斯环黑白单次扭转皮筋应用图标"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroIconFailed(true)}
                    className="h-full w-full object-cover invert dark:invert-0"
                  />
                )}
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  rikkahub/rikkahub <span aria-hidden="true">·</span> MiaoWuNYA/rikkahub-sillytavern-android <span aria-hidden="true">·</span> Android Kotlin &amp; Termux
                </p>
                <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl [text-wrap:balance]">
                  {config.appName} · 移动端整合自动化部署工作台
                </h1>
                <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  将上游 RikkaHub 的 Proot Linux Agent 沙盒、MCP 协议与多模型路由，和 MiaoWuNYA 分支的 SillyTavern 角色卡/世界书、前缀缓存、RAG 记忆及 QQ Bot 生态整合为单一可执行部署脚本与可上传 GitHub 自动发布 APK 的工程包。
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsDark((d) => !d)}
                aria-label={isDark ? '切换为浅色主题' : '切换为深色主题'}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                <span>{isDark ? '浅色视图' : '深色视图'}</span>
              </button>
            </div>
          </div>

          {/* Preset Mode Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 dark:border-slate-800 py-3.5">
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-200/70 dark:bg-slate-900 p-1">
              {(
                [
                  ['termux-fusion', 'Termux 源码融合'],
                  ['release-bridge', '双端发行版 + 桥接'],
                  ['adb-push', 'ADB 无线推送'],
                  ['ci-cloud', 'GitHub Actions 云构建'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => applyQuickProfile(key)}
                  className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activePreset === key
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:flex sm:items-center gap-6 text-xs">
              <div>
                <span className="text-slate-500 dark:text-slate-400">应用名称</span>
                <p className="font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[140px]">
                  {config.appName}
                </p>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">已激活特性</span>
                <p className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {config.enabledFeatures.length} / {REPO_FEATURES.length} 项
                </p>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">目标包名</span>
                <p className="font-mono font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[190px]">
                  {config.packageId}
                </p>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">MCP 服务</span>
                <p className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {config.enabledMcpPresets.length} 个预设
                </p>
              </div>
            </div>
          </div>
        </section>

        <FeatureMatrix
          enabledFeatures={config.enabledFeatures}
          onToggleFeature={handleToggleFeature}
          onSelectAllRepo={handleSelectAllRepo}
        />

        <ConfigWorkbench
          config={config}
          selectedIconId={selectedIconId}
          onSelectIconId={setSelectedIconId}
          onChange={handlePatchConfig}
          onToggleMcp={handleToggleMcp}
        />

        <ScriptInspector
          config={config}
          onDownloadScript={handleDownloadScript}
          onDownloadWorkflow={handleDownloadWorkflow}
          onDownloadGitHubBundle={handleDownloadGitHubBundle}
        />

        <DeployGuide />
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-4 py-6 sm:px-6 text-xs text-slate-500 dark:text-slate-400">
          <p>莫比乌斯环 · 整合 rikkahub/rikkahub 与 MiaoWuNYA/rikkahub-sillytavern-android 部署工具链</p>
          <div className="flex items-center gap-4">
            <a
              href="https://github.com/rikkahub/rikkahub"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              rikkahub/rikkahub
            </a>
            <a
              href="https://github.com/MiaoWuNYA/rikkahub-sillytavern-android"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              MiaoWuNYA/rikkahub-sillytavern-android
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
