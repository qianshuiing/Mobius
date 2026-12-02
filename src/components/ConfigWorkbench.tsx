import { Download } from 'lucide-react';
import { useState } from 'react';
import { MCP_PRESETS } from '../data/repoFeatures';
import {
  BaseRepo,
  BuildVariant,
  DeployConfig,
  DeployMode,
  FusionStrategy,
  MirrorPreset,
} from '../types/deploy';

const ICON_SRC = '/src/assets/images/mobius_bw_light_1796227021444.jpg';

const ICON_VARIANTS = [
  {
    id: 'dark-launcher',
    label: '黑底白环 · 扭转皮筋 (512×512 PNG)',
    src: ICON_SRC,
    invert: true,
    alt: '莫比乌斯环黑白单次扭转皮筋黑底桌面图标',
  },
  {
    id: 'light-emblem',
    label: '白底黑环 · 扭转皮筋 (512×512 PNG)',
    src: ICON_SRC,
    invert: false,
    alt: '莫比乌斯环黑白单次扭转皮筋白底桌面图标',
  },
] as const;

interface ConfigWorkbenchProps {
  config: DeployConfig;
  selectedIconId: 'dark-launcher' | 'light-emblem';
  onSelectIconId: (id: 'dark-launcher' | 'light-emblem') => void;
  onChange: (patch: Partial<DeployConfig>) => void;
  onToggleMcp: (id: string) => void;
}

export function ConfigWorkbench({
  config,
  selectedIconId,
  onSelectIconId,
  onChange,
  onToggleMcp,
}: ConfigWorkbenchProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const activeIcon = ICON_VARIANTS.find((v) => v.id === selectedIconId) ?? ICON_VARIANTS[0];

  const handleDownloadPngIcon = () => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      if (activeIcon.invert) {
        ctx.filter = 'invert(1)';
      }
      ctx.drawImage(img, 0, 0, 512, 512);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'mobius-icon.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }, 'image/png');
    };
    img.src = activeIcon.src;
  };

  const segmentedBtn = (active: boolean) =>
    `min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
      active
        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
    }`;

  return (
    <section id="configure" className="scroll-mt-20">
      <div className="mb-5">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
          02. 移动端部署参数、应用品牌与图标配置
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          自定义包名、应用名称（莫比乌斯环）、桌面图标及 Termux / ADB / GitHub Actions 参数。
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Core Strategy & Target Parameters */}
        <div className="lg:col-span-7 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                部署目标环境
              </label>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 dark:bg-slate-950 p-1">
                {(
                  [
                    ['termux', 'Termux 本机'],
                    ['adb', 'ADB 推送'],
                    ['ci', '云端 CI'],
                  ] as [DeployMode, string][]
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onChange({ mode: value })}
                    className={segmentedBtn(config.mode === value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                网络加速镜像
              </label>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 dark:bg-slate-950 p-1">
                {(
                  [
                    ['direct', '直连'],
                    ['ghfast', 'ghfast.top'],
                    ['china-all', '国内全栈'],
                  ] as [MirrorPreset, string][]
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onChange({ mirror: value })}
                    className={segmentedBtn(config.mirror === value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                双仓库整合策略
              </label>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 dark:bg-slate-950 p-1">
                {(
                  [
                    ['source-fusion', '源码深度融合'],
                    ['release-bridge', '双端发行+桥接'],
                  ] as [FusionStrategy, string][]
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onChange({ strategy: value })}
                    className={segmentedBtn(config.strategy === value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                融合基线与构建变体
              </label>
              <div className="flex gap-2">
                <select
                  aria-label="选择融合基线仓库"
                  value={config.baseRepo}
                  onChange={(e) => onChange({ baseRepo: e.target.value as BaseRepo })}
                  disabled={config.strategy !== 'source-fusion'}
                  className="min-h-[40px] flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-slate-900 dark:text-slate-100 disabled:opacity-50"
                >
                  <option value="miaowunya-base">酒馆端基线 (合入 Proot/MCP)</option>
                  <option value="upstream-base">官方端基线 (合入 ST/RAG)</option>
                </select>
                <select
                  aria-label="选择构建变体"
                  value={config.buildVariant}
                  onChange={(e) => onChange({ buildVariant: e.target.value as BuildVariant })}
                  className="min-h-[40px] w-28 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs font-mono text-slate-900 dark:text-slate-100"
                >
                  <option value="release">release</option>
                  <option value="debug">debug</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label htmlFor="appName" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                软件显示名称 (app_name)
              </label>
              <input
                id="appName"
                type="text"
                value={config.appName}
                onChange={(e) => onChange({ appName: e.target.value || '莫比乌斯环' })}
                className="min-h-[40px] w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-xs font-medium text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="packageId" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                自定义 Android 包名 (applicationId)
              </label>
              <input
                id="packageId"
                type="text"
                value={config.packageId}
                onChange={(e) =>
                  onChange({ packageId: e.target.value.trim() || 'me.rerere.mobius.unified' })
                }
                className="min-h-[40px] w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="workspaceDir" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Android 共享工作区目录
              </label>
              <input
                id="workspaceDir"
                type="text"
                value={config.workspaceDir}
                onChange={(e) =>
                  onChange({ workspaceDir: e.target.value.trim() || '/sdcard/MobiusUnified' })
                }
                className="min-h-[40px] w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {config.mode === 'adb' ? (
              <div>
                <label htmlFor="adbTarget" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  ADB 目标地址 (IP:端口 或序列号)
                </label>
                <input
                  id="adbTarget"
                  type="text"
                  value={config.adbTarget}
                  onChange={(e) => onChange({ adbTarget: e.target.value })}
                  className="min-h-[40px] w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            ) : (
              <div>
                <label htmlFor="prootDistro" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Proot Agent 沙盒发行版
                </label>
                <select
                  id="prootDistro"
                  value={config.prootDistro}
                  onChange={(e) =>
                    onChange({ prootDistro: e.target.value as DeployConfig['prootDistro'] })
                  }
                  className="min-h-[40px] w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 font-mono text-xs text-slate-900 dark:text-slate-100"
                >
                  <option value="ubuntu">ubuntu (推荐 · 完整 MCP/Python 兼容)</option>
                  <option value="debian">debian (稳定轻量)</option>
                  <option value="alpine">alpine (极小体积)</option>
                </select>
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={config.patchAppBranding}
                onChange={(e) => onChange({ patchAppBranding: e.target.checked })}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>自动覆写 strings.xml 应用名与桌面图标</span>
            </label>

            <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={config.autoGenerateGoogleServices}
                onChange={(e) => onChange({ autoGenerateGoogleServices: e.target.checked })}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>自动补全 google-services.json（解决 Gradle 构建报错）</span>
            </label>

            <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={config.enableTermuxWakeLock}
                onChange={(e) => onChange({ enableTermuxWakeLock: e.target.checked })}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>启用 Termux Wake-Lock 防止息屏断连</span>
            </label>

            <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={config.enableGradleRamLimit}
                onChange={(e) => onChange({ enableGradleRamLimit: e.target.checked })}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>限制 Gradle 堆内存为 {config.gradleMaxHeapMb}MB（防手机 OOM）</span>
            </label>

            <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer sm:col-span-2">
              <input
                type="checkbox"
                checked={config.enableQqBotBridge}
                onChange={(e) => onChange({ enableQqBotBridge: e.target.checked })}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>生成 QQ Bot 与本地插件桥接守护 (:{config.qqBotPort})</span>
            </label>
          </div>
        </div>

        {/* Right: Mobius Icon Designer & MCP Presets */}
        <div className="lg:col-span-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-5">
          {/* App Icon Showcase & PNG Export */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                「{config.appName}」桌面图标设计
              </h3>
              <button
                type="button"
                onClick={handleDownloadPngIcon}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>下载 mobius-icon.png</span>
              </button>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex gap-2.5">
                {ICON_VARIANTS.map((variant) => {
                  const selected = variant.id === selectedIconId;
                  const failed = failedImages[variant.id];
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => onSelectIconId(variant.id)}
                      className={`group relative h-20 w-20 overflow-hidden rounded-2xl border-2 transition-colors cursor-pointer shrink-0 ${
                        selected
                          ? 'border-indigo-600 dark:border-indigo-400'
                          : 'border-slate-200 dark:border-slate-700 opacity-75 hover:opacity-100'
                      }`}
                    >
                      {failed ? (
                        <div className="flex h-full w-full items-center justify-center bg-slate-900 text-xs font-mono text-slate-300">
                          ∞
                        </div>
                      ) : (
                        <img
                          src={variant.src}
                          alt={variant.alt}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [variant.id]: true }))
                          }
                          className={`h-full w-full object-cover ${variant.invert ? 'invert' : ''}`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="min-w-0 flex-1 text-xs space-y-1">
                <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                  {activeIcon.label}
                </p>
                <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                  下载后将 <code className="font-mono text-slate-700 dark:text-slate-300">mobius-icon.png</code> 与脚本置于同目录或仓库根目录，编译时将自动替换所有 mipmap 桌面图标。
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                预置 MCP 服务与酒馆桥接
              </h3>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {config.enabledMcpPresets.length}/{MCP_PRESETS.length}
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
              {MCP_PRESETS.map((preset) => {
                const active = config.enabledMcpPresets.includes(preset.id);
                return (
                  <label
                    key={preset.id}
                    className="flex items-start gap-3 px-3.5 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() => onToggleMcp(preset.id)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-900 dark:text-slate-100">
                        {preset.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {preset.description}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="customGsJson"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              可选：自定义 google-services.json 内容（留空则自动生成兼容占位）
            </label>
            <textarea
              id="customGsJson"
              rows={3}
              placeholder='{"project_info": {"project_id": "..."}, ...}'
              value={config.customGoogleServicesJson}
              onChange={(e) => onChange({ customGoogleServicesJson: e.target.value })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
