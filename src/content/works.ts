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
  | "layers"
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
    body: "Microsoft Copilot、Dify、Amazon Bedrockの活用について、社内で導入を進めるチームの技術相談に対応しました。",
  },
  {
    service: "genai",
    motif: "barChart",
    client: "内装・建設業",
    ledBy: "company",
    title: "生成AIの指示文設計と性能評価",
    body: "業務で使う生成AIサービス向けに指示文を設計し、出力の質を評価しました。",
  },
  {
    service: "genai",
    motif: "checkedPage",
    client: "SaaS企業",
    ledBy: "company",
    title: "ブログ記事のチェックを自動化する試み",
    body: "Copilot Studioを使い、ブログ記事をチェックするツールを作成できるか検証しました。",
  },
  {
    service: "genai",
    motif: "conveyor",
    client: "大手SIerグループ",
    ledBy: "company",
    title: "Copilotと業務自動化の技術検証",
    body: "Microsoft Copilotの調査・検証に加え、Power Automateを使った業務フローの検証と開発を担当しました。",
  },
  {
    service: "genai",
    motif: "promptSheet",
    client: "大手外資系食品メーカー",
    ledBy: "representative",
    title: "生成AIへの指示文の設計",
    body: "生成AIに与える指示文を設計するプロンプトエンジニアリングを担当しました。",
  },
  {
    service: "agent",
    motif: "bank",
    client: "金融機関向け",
    ledBy: "representative",
    title: "銀行手続きを支援するAIエージェントの実証実験",
    body: "利用者が会話で手続きを依頼し、内容を承認すると処理が進む仕組みです。代表はプロジェクトマネージャーとして実証実験に参画し、システム設計、実装の一部、コードレビューも担当しました。",
    featured: true,
  },
  {
    service: "agent",
    motif: "photoTag",
    client: "大手広告代理店グループ",
    ledBy: "company",
    title: "素材の自動タグ付けと検索の検証",
    body: "自動タグ付けに必要な機能を絞り、要件定義から設計、実装、検証まで担当しました。画像と文章を組み合わせて資料を検索する仕組みも、Azure上で試作・検証しました。",
    featured: true,
  },
  {
    service: "agent",
    motif: "cardFile",
    client: "AIデータ関連スタートアップ",
    ledBy: "company",
    title: "通信事業者向けの検索データ整備",
    body: "Difyの検索機能で利用できるように、取り込み前の資料の形式を揃え、データをクレンジングしました。",
  },
  {
    service: "agent",
    motif: "hub",
    client: "ヘルスケア系IT企業",
    ledBy: "company",
    title: "検索と外部機能を組み合わせる技術検証",
    body: "Amazon Bedrockで、資料を検索して回答する仕組みと、エージェントが外部機能を呼び出す仕組みを検証しました。GPTsの検証も担当しました。",
  },
  {
    service: "agent",
    motif: "database",
    client: "中堅SIer",
    ledBy: "representative",
    title: "言語モデルの選定とデータベース連携の検証",
    body: "生成AIの実証実験で、モデル選定とPythonによる開発を担当しました。LangChainを使ったデータベース連携のほか、LlamaIndexやOpen Interpreterも検証しました。",
  },
  {
    service: "cloud",
    motif: "serverGroup",
    client: "大手コンサルティングファーム",
    ledBy: "company",
    title: "生成AI向けAWS基盤の設計・構築",
    body: "システムの非機能要件を調査し、設計書の作成と基盤構築を担当しました。構成を管理するTerraformのコードも整理しました。",
    featured: true,
  },
  {
    service: "cloud",
    motif: "layers",
    client: "大手SIerグループ",
    ledBy: "company",
    title: "生成AI基盤の要件調査とデータ基盤の刷新支援",
    body: "生成AI基盤の非機能要件を調べました。データ基盤の入れ替えでは、課題と要件を整理し、検討資料を作成しました。",
  },
  {
    service: "cloud",
    motif: "padlock",
    client: "アプリ開発企業",
    ledBy: "company",
    title: "AWSのセキュリティ設計支援",
    body: "アプリケーションを動かすAWS環境の設計について、セキュリティを中心に助言しました。",
  },
  {
    service: "cloud",
    motif: "laptop",
    client: "ITスタートアップ",
    ledBy: "company",
    title: "チャットボット開発とAWSの運用",
    body: "Difyで資料を検索して回答するチャットボットを開発しました。AWSの運用保守とコストの見直しも担当しました。",
  },
];
