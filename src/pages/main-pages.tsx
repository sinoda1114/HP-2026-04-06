import { For, type JSX } from "solid-js";
import { DevelopmentSupport, ProjectsJump, ProjectsSection } from "../components/Projects";
import { ServiceIcon } from "../components/ServiceIcon";
import { EmailLink, PageTitle, ServiceJump, TextLink, WorkArticle } from "../components/parts";
import { services } from "../content/services";
import { works } from "../content/works";
import { site } from "../site";

export function ServicesPage(): JSX.Element {
  return (
    <section class="wrap detail">
      <PageTitle en="Services" ja="サービス" />
      <ServiceJump />
      <For each={services}>
        {(service) => (
          <div id={service.id} class="block">
            <div class="pic">
              <ServiceIcon id={service.id} />
            </div>
            <div>
              <h2>{service.title}</h2>
              <p class="question">{service.question}</p>
              <ol>
                <For each={service.steps}>{(step) => <li>{step}</li>}</For>
              </ol>
              <TextLink href={`/works#${service.id}`}>関連する実績を見る</TextLink>
              {service.id === "genai" ? <DevelopmentSupport /> : null}
            </div>
          </div>
        )}
      </For>
    </section>
  );
}

export function WorksPage(): JSX.Element {
  return (
    <section class="wrap detail">
      <PageTitle en="Works" ja="実績" />
      <p class="note">
        Waalsforceが手がけた案件と、代表が参画したプロジェクトをご紹介します。お客様の社名は非公開です。
      </p>
      <ServiceJump />
      <ProjectsJump />
      <For each={services}>
        {(service) => (
          <div id={service.id} class="block">
            <div>
              <h2>{service.title}</h2>
              <TextLink href={`/services#${service.id}`}>支援内容を見る</TextLink>
            </div>
            <div class="entries">
              <For each={works.filter((work) => work.service === service.id)}>
                {(work) => <WorkArticle work={work} />}
              </For>
            </div>
          </div>
        )}
      </For>
      <ProjectsSection />
    </section>
  );
}

export function CompanyPage(): JSX.Element {
  return (
    <section class="wrap detail">
      <PageTitle en="Company" ja="会社概要" />
      <div class="block about">
        <div>
          <h2>{site.legalName}</h2>
        </div>
        <div class="entries">
          <dl>
            <div>
              <dt>会社名</dt>
              <dd>{site.legalName}</dd>
            </div>
            <div>
              <dt>代表者</dt>
              <dd>{site.representative}</dd>
            </div>
            <div>
              <dt>設立</dt>
              <dd>{site.founded}</dd>
            </div>
            <div>
              <dt>資本金</dt>
              <dd>{site.capital}</dd>
            </div>
            <div>
              <dt>業種</dt>
              <dd>{site.businessType}</dd>
            </div>
            <div>
              <dt>所在地</dt>
              <dd>
                {site.address.postal}
                <br />
                {site.address.lines[0]}
                <br />
                {site.address.lines[1]}
              </dd>
            </div>
          </dl>
          <TextLink href="/legal/tokushoho">特定商取引法に基づく表記</TextLink>
        </div>
      </div>
    </section>
  );
}

export function ContactPage(): JSX.Element {
  return (
    <section class="wrap detail">
      <PageTitle en="Contact" ja="お問い合わせ" />
      <div class="block about">
        <div>
          <h2>メールでのご相談</h2>
        </div>
        <div>
          <p>
            取り組みたい業務や、いまお困りのことをお聞かせください。
            <br />
            ご相談は以下のメールアドレスまでお送りください。
          </p>
          <EmailLink />
          <TextLink href="/privacy">プライバシーポリシー</TextLink>
        </div>
      </div>
    </section>
  );
}

export function NotFoundPage(): JSX.Element {
  return (
    <section class="wrap detail">
      <h1 class="ja">ページが見つかりません</h1>
      <div class="page-body">
        <p>404：URLが間違っているか、ページが移動した可能性があります。</p>
        <TextLink href="/">トップへ戻る</TextLink>
      </div>
    </section>
  );
}
