import type { ServiceId } from "./services";

/** 実績に添える絵の題材。絵は components/WorkIcon.tsx が持つ。 */
export type WorkMotif =
  | "dialogue"
  | "barChart"
  | "checkedPage"
  | "conveyor"
  | "promptSheet"
  | "bank"
  | "photoTag"
  | "cardFile"
  | "hub"
  | "database"
  | "serverGroup"
  | "requirementsReview"
  | "padlock"
  | "laptop";

export interface Work {
  service: ServiceId;
  motif: WorkMotif;
  client: string;
  /** representative は代表が個人として参画した事例。会社の受注実績とは表示を分ける。 */
  ledBy: "company" | "representative";
  title: string;
  body: string;
  /** トップページにも載せる。 */
  featured?: true;
}

export const works: readonly Work[] = [
  {
    service: "genai",
    motif: "dialogue",
    client: "大手ITサービス企業",
    ledBy: "company",
    title: "生成AI推進チームへの技術支援",
    body: "Microsoft Copilot、Dify、Amazon Bedrockの活用について、社内推進チームからの技術相談に対応。",
  },
  {
    service: "genai",
    motif: "barChart",
    client: "内装・建設業",
    ledBy: "company",
    title: "生成AIの指示文設計と性能評価",
    body: "業務で使う生成AIサービス向けに指示文を設計し、出力の質を評価。",
  },
  {
    service: "genai",
    motif: "checkedPage",
    client: "SaaS企業",
    ledBy: "company",
    title: "ブログ記事の確認作業を自動化するための技術検証",
    body: "Copilot Studioで記事のチェックツールを開発できるか検証。",
  },
  {
    service: "genai",
    motif: "conveyor",
    client: "大手SIerグループ",
    ledBy: "company",
    title: "Copilotと業務自動化の技術検証",
    body: "Microsoft Copilotの調査・検証と、Power Automateを使った業務フローの検証・開発を担当。",
  },
  {
    service: "genai",
    motif: "promptSheet",
    client: "大手外資系食品メーカー",
    ledBy: "representative",
    title: "生成AIへの指示文の設計",
    body: "生成AIのプロンプトエンジニアリング（指示文の設計）を担当。",
  },
  {
    service: "agent",
    motif: "bank",
    client: "金融機関向け",
    ledBy: "representative",
    title: "銀行手続きを支援するAIエージェントの実証実験",
    body: "利用者が対話で手続きを依頼し、内容を承認すると処理が進む仕組みを検証。代表はプロジェクトマネージャーとして参画し、システム設計、一部の実装、コードレビューも担当。",
    featured: true,
  },
  {
    service: "agent",
    motif: "photoTag",
    client: "大手広告代理店グループ",
    ledBy: "company",
    title: "素材の自動タグ付けと検索の検証",
    body: "自動タグ付けシステムの課題整理とMVPの定義から、要件定義・設計・実装・検証までを担当。実装・検証にはClaude Codeを活用。別途、Azure上で画像と文章を組み合わせた検索のPoC環境を構築・検証。",
    featured: true,
  },
  {
    service: "agent",
    motif: "cardFile",
    client: "AIデータ関連スタートアップ",
    ledBy: "company",
    title: "通信事業者向けの検索データ整備",
    body: "Difyでの検索に向け、取り込み前に資料の形式を統一し、データをクレンジング。",
  },
  {
    service: "agent",
    motif: "hub",
    client: "ヘルスケア系IT企業",
    ledBy: "company",
    title: "検索と外部機能を組み合わせる技術検証",
    body: "Amazon Bedrockで、資料の検索に基づく回答と、AIエージェントによる外部機能の呼び出しを検証。GPTsの検証も担当。",
  },
  {
    service: "agent",
    motif: "database",
    client: "中堅SIer",
    ledBy: "representative",
    title: "言語モデルの選定とデータベース連携の検証",
    body: "生成AIの実証実験で、モデルの選定とPythonによる開発を担当。LangChainを使ったデータベース連携のほか、LlamaIndexやOpen Interpreterも検証。",
  },
  {
    service: "cloud",
    motif: "serverGroup",
    client: "大手コンサルティングファーム",
    ledBy: "company",
    title: "生成AI向けAWS基盤の設計・構築",
    body: "非機能要件の調査から設計書の作成、AWS基盤の構築までを担当。構成管理に使うTerraformのコードも整理。",
    featured: true,
  },
  {
    service: "cloud",
    motif: "requirementsReview",
    client: "大手SIerグループ",
    ledBy: "company",
    title: "生成AI基盤の要件調査とデータ基盤の刷新支援",
    body: "生成AI基盤の非機能要件を調査。データ基盤の刷新に向けて課題と要件を整理し、検討資料を作成。",
  },
  {
    service: "cloud",
    motif: "padlock",
    client: "アプリ開発企業",
    ledBy: "company",
    title: "AWSのセキュリティ設計支援",
    body: "アプリケーションを動かすAWS環境の設計について、セキュリティを中心に助言。",
  },
  {
    service: "cloud",
    motif: "laptop",
    client: "ITスタートアップ",
    ledBy: "company",
    title: "チャットボット開発とAWSの運用",
    body: "資料を検索して回答するチャットボットをDifyで開発。AWSの運用・保守とコストの見直しも担当。",
  },
];
