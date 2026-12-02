export function DeployGuide() {
  const steps = [
    {
      index: '01',
      title: 'Termux 本机直接运行（支持自动下载依赖与共享目录）',
      detail:
        '在手机安装 F-Droid 版 Termux 后，将 deploy-mobius-unified.sh（以及可选的 mobius-icon.png）放入 Download 目录，执行 termux-setup-storage 并运行脚本，即可自动完成环境检测、仓库融合、应用改名换标与 Proot/SillyTavern 初始化。',
    },
    {
      index: '02',
      title: '可直接上传 GitHub 仓库实现云端自动编译 APK',
      detail:
        '两仓库源码完整编译需 JDK 17、Bun 与 Android SDK。若手机内存不足，可直接新建 GitHub 仓库并上传 build-mobius-unified.yml（放入 .github/workflows/）与 mobius-icon.png（根目录），在 Actions 页面点击 Run workflow 即可生成带「莫比乌斯环」名称与图标的 APK。',
    },
    {
      index: '03',
      title: '统一共享工作区与 MCP / QQ Bot 联动',
      detail:
        '脚本将在 /sdcard/MobiusUnified/ 下统一建立 characters、worlds、presets、regex、themes 与 mcp 目录，并生成 st-mcp-bridge.mjs 索引脚本与 start-unified-bridge.sh 守护入口，让原生酒馆角色卡与上游 Proot Agent 共享同一份数据资产。',
    },
  ];

  return (
    <section id="guide" className="scroll-mt-20">
      <div className="mb-5">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
          04. 移动端执行说明与注意事项
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          汇总两仓库在 Android 真机部署中的关键约束与对应自动化处理机制。
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {steps.map((item) => (
          <div
            key={item.index}
            className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl p-5"
          >
            <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
              {item.index}
            </span>
            <h3 className="mt-2 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              {item.title}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
