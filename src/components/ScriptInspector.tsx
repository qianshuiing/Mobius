import { Check, Copy, Download, Play, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DeployConfig, SimulationStep } from '../types/deploy';
import {
  buildSimulationSteps,
  generateGitHubActionsWorkflow,
  generateTermuxOneLiner,
  generateUnifiedDeployScript,
} from '../utils/scriptGenerator';

interface ScriptInspectorProps {
  config: DeployConfig;
  onDownloadScript: () => void;
  onDownloadWorkflow: () => void;
  onDownloadGitHubBundle: () => void;
}

type OutputTab = 'bash' | 'workflow' | 'dryrun';

export function ScriptInspector({
  config,
  onDownloadScript,
  onDownloadWorkflow,
  onDownloadGitHubBundle,
}: ScriptInspectorProps) {
  const [activeTab, setActiveTab] = useState<OutputTab>('bash');
  const [copiedId, setCopiedId] = useState<'script' | 'oneliner' | null>(null);
  const [simSteps, setSimSteps] = useState<SimulationStep[]>(() => buildSimulationSteps(config));
  const [simRunning, setSimRunning] = useState(false);

  const bashScript = useMemo(() => generateUnifiedDeployScript(config), [config]);
  const workflowYaml = useMemo(() => generateGitHubActionsWorkflow(config), [config]);
  const oneLiner = useMemo(() => generateTermuxOneLiner(config), [config]);

  useEffect(() => {
    setSimRunning(false);
    setSimSteps(buildSimulationSteps(config));
  }, [config]);

  const displayedCode = activeTab === 'bash' ? bashScript : workflowYaml;
  const lineCount = displayedCode.split('\n').length;
  const byteSizeKb = (new Blob([displayedCode]).size / 1024).toFixed(1);

  const handleCopy = async (text: string, type: 'script' | 'oneliner') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(type);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const runDrySimulation = () => {
    if (simRunning) return;
    const fresh = buildSimulationSteps(config);
    setSimSteps(fresh);
    setSimRunning(true);

    fresh.forEach((_, idx) => {
      setTimeout(() => {
        setSimSteps((prev) =>
          prev.map((step, i) =>
            i === idx ? { ...step, status: 'running' } : i < idx ? { ...step, status: 'done' } : step
          )
        );
      }, idx * 450);

      setTimeout(() => {
        setSimSteps((prev) =>
          prev.map((step, i) => (i === idx ? { ...step, status: 'done' } : step))
        );
        if (idx === fresh.length - 1) {
          setSimRunning(false);
        }
      }, idx * 450 + 360);
    });
  };

  return (
    <section id="script" className="scroll-mt-20">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
            03. 自动化整合脚本与 GitHub 云打包工作流
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            一键打包下载含 Workflow、脚本与图标的 GitHub 工程包，上传后由 Actions 自动编译签名并发布 APK 到 Releases。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleCopy(displayedCode, 'script')}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedId === 'script' ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span>已复制代码</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>复制当前产物</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={activeTab === 'workflow' ? onDownloadWorkflow : onDownloadScript}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{activeTab === 'workflow' ? '仅下载 YAML' : '仅下载 .sh'}</span>
          </button>

          <button
            type="button"
            onClick={onDownloadGitHubBundle}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 dark:hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>导出 GitHub 工程包 (.zip)</span>
          </button>
        </div>
      </div>

      {/* One-liner command bar */}
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3">
        <div className="min-w-0 flex-1">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            移动端执行命令：
          </span>
          <code className="mt-1 block overflow-x-auto font-mono text-xs text-slate-900 dark:text-slate-100 whitespace-nowrap">
            {oneLiner}
          </code>
        </div>
        <button
          type="button"
          onClick={() => handleCopy(oneLiner, 'oneliner')}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copiedId === 'oneliner' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copiedId === 'oneliner' ? '已复制' : '复制命令'}</span>
        </button>
      </div>

      {/* Main Inspector Container */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-950 text-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-2.5">
          <div className="flex items-center gap-1 rounded-lg bg-slate-950 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('bash')}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'bash'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              deploy-mobius-unified.sh
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('workflow')}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'workflow'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              build-mobius-unified.yml
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('dryrun')}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'dryrun'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              流水线 Dry-Run 演练
            </button>
          </div>

          {activeTab !== 'dryrun' ? (
            <div className="font-mono text-xs text-slate-400 tabular-nums">
              {lineCount} 行 <span aria-hidden="true">·</span> {byteSizeKb} KB
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={runDrySimulation}
                disabled={simRunning}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{simRunning ? '执行演练中...' : '模拟执行部署'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSimRunning(false);
                  setSimSteps(buildSimulationSteps(config));
                }}
                aria-label="重置演练状态"
                className="inline-flex min-h-[34px] items-center justify-center rounded-md border border-slate-700 px-2.5 text-slate-300 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {activeTab === 'dryrun' ? (
          <div className="p-5 space-y-4 font-mono text-xs">
            {simSteps.map((step) => (
              <div
                key={step.id}
                className="border border-slate-800 rounded-lg bg-slate-900/60 p-3.5"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-semibold text-slate-100">{step.title}</span>
                  <span
                    className={`text-xs ${
                      step.status === 'done'
                        ? 'text-emerald-400'
                        : step.status === 'running'
                          ? 'text-amber-400'
                          : 'text-slate-500'
                    }`}
                  >
                    {step.status === 'done'
                      ? '已完成'
                      : step.status === 'running'
                        ? '正在执行'
                        : '待执行'}
                  </span>
                </div>
                <div className="space-y-1 text-slate-300">
                  {step.logs.map((line, idx) => (
                    <div key={idx} className="leading-relaxed">
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="max-h-[520px] overflow-auto p-4 font-mono text-xs leading-6">
            <table className="w-full border-collapse">
              <tbody>
                {displayedCode.split('\n').map((line, index) => (
                  <tr key={index} className="hover:bg-slate-900/80">
                    <td className="select-none pr-4 text-right text-slate-600 tabular-nums align-top w-10">
                      {index + 1}
                    </td>
                    <td className="whitespace-pre text-slate-200">{line || ' '}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
