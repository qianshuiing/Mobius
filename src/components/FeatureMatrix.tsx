import { Check, ExternalLink } from 'lucide-react';
import { REPO_FEATURES, REPO_METADATA } from '../data/repoFeatures';
import { RepoSource } from '../types/deploy';

interface FeatureMatrixProps {
  enabledFeatures: string[];
  onToggleFeature: (id: string) => void;
  onSelectAllRepo: (repo: RepoSource, enable: boolean) => void;
}

export function FeatureMatrix({
  enabledFeatures,
  onToggleFeature,
  onSelectAllRepo,
}: FeatureMatrixProps) {
  const upstreamFeatures = REPO_FEATURES.filter((f) => f.repo === 'upstream');
  const miaowunyaFeatures = REPO_FEATURES.filter((f) => f.repo === 'miaowunya');

  const renderColumn = (
    repo: RepoSource,
    title: string,
    meta: (typeof REPO_METADATA)['upstream'] | (typeof REPO_METADATA)['miaowunya'],
    features: typeof REPO_FEATURES
  ) => {
    const activeCount = features.filter((f) => enabledFeatures.includes(f.id)).length;
    const allSelected = activeCount === features.length;

    return (
      <div className="flex flex-col border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 rounded-xl overflow-hidden">
        <div className="border-b border-slate-200 dark:border-slate-800 px-5 py-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                {title}
              </h3>
              <a
                href={meta.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`打开 ${title} GitHub 仓库`}
                className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors shrink-0"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {meta.stack} <span aria-hidden="true">·</span> {meta.license}
            </p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{meta.tagline}</p>
          </div>

          <button
            type="button"
            onClick={() => onSelectAllRepo(repo, !allSelected)}
            className="min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {allSelected ? '取消全选' : '全部启用'}
          </button>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {features.map((feature) => {
            const enabled = enabledFeatures.includes(feature.id);
            return (
              <button
                key={feature.id}
                type="button"
                onClick={() => onToggleFeature(feature.id)}
                className="w-full text-left px-5 py-3.5 flex items-start gap-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                    enabled
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950'
                  }`}
                  aria-hidden="true"
                >
                  {enabled && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {feature.name}
                    </span>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      {feature.category}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {feature.summary}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-slate-400 dark:text-slate-500">
                    {feature.modulePath}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 px-5 py-2.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>默认包名: {meta.defaultPackageId}</span>
          <span className="font-mono tabular-nums">
            已选 {activeCount}/{features.length}
          </span>
        </div>
      </div>
    );
  };

  return (
    <section id="architecture" className="scroll-mt-20">
      <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
            01. 双仓库特性整合矩阵
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            勾选需要纳入统一部署清单的功能模块，脚本将自动同步资产、生成清单并配置对应运行时。
          </p>
        </div>
        <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          总计已启用 {enabledFeatures.length} / {REPO_FEATURES.length} 个模块
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-stretch">
        {renderColumn('upstream', 'rikkahub / rikkahub', REPO_METADATA.upstream, upstreamFeatures)}
        {renderColumn(
          'miaowunya',
          'MiaoWuNYA / rikkahub-sillytavern-android',
          REPO_METADATA.miaowunya,
          miaowunyaFeatures
        )}
      </div>
    </section>
  );
}
