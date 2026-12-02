export type DeployMode = 'termux' | 'adb' | 'ci';
export type FusionStrategy = 'release-bridge' | 'source-fusion';
export type MirrorPreset = 'direct' | 'ghfast' | 'china-all';
export type BuildVariant = 'release' | 'debug';
export type BaseRepo = 'miaowunya-base' | 'upstream-base';

export type RepoSource = 'upstream' | 'miaowunya';

export interface RepoFeature {
  id: string;
  repo: RepoSource;
  name: string;
  category: string;
  summary: string;
  modulePath: string;
  requiredByDefault?: boolean;
}

export interface McpPreset {
  id: string;
  name: string;
  command: string;
  args: string[];
  description: string;
}

export interface DeployConfig {
  mode: DeployMode;
  strategy: FusionStrategy;
  baseRepo: BaseRepo;
  mirror: MirrorPreset;
  buildVariant: BuildVariant;
  packageId: string;
  appName: string;
  adbTarget: string;
  workspaceDir: string;
  prootDistro: 'ubuntu' | 'alpine' | 'debian';
  enableTermuxWakeLock: boolean;
  enableGradleRamLimit: boolean;
  gradleMaxHeapMb: number;
  autoGenerateGoogleServices: boolean;
  customGoogleServicesJson: string;
  enabledFeatures: string[];
  enabledMcpPresets: string[];
  enableQqBotBridge: boolean;
  qqBotPort: number;
  patchAppBranding: boolean;
}

export interface SimulationStep {
  id: string;
  title: string;
  status: 'pending' | 'running' | 'done';
  logs: string[];
}
