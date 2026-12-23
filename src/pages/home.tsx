import { For, type JSX } from "solid-js";
import { Icon } from "../components/Icon";
import { Island } from "../components/Island";
import { ProjectsMore } from "../components/Projects";
import { ServiceIcon } from "../components/ServiceIcon";
import { TextLink, WorkArticle } from "../components/parts";
import { services } from "../content/services";
import { works } from "../content/works";
import { site } from "../site";

export function HomePage(): JSX.Element {
  return (
    <>
      <section class="hero">
        <div class="wrap stage">
          <div class="intro">
            <div class="eyebrow">AI &amp; CLOUD CONSULTING</div>
            <h1>
              人と<span class="latin">AI</span>で
              <br />
              <span class="blue">未来をつくる</span>
            </h1>
            <p>
              一人ひとりの経験を、みんなの力に。
              <br />
              Waalsforceは生成AIとクラウドを活用し、
              <br class="wide" />
              <span class="nowrap">現場の知恵を</span>チームで生かす
              <span class="nowrap">仕組みをつくります。</span>
            </p>
            <div class="actions">
              <a class="primary" href="#services">
                サービス
                <Icon name="arrow" />
              </a>
              <TextLink href="#works">実績</TextLink>
            </div>
          </div>
          <Island name="hero" path="/" />
          <a class="scroll" href="#services">
            <Icon name="arrow" /> SCROLL
          </a>
        </div>
      </section>

      <section class="wrap block" id="services">
        <div class="sectTitle">
          <h2 lang="en">Services</h2>
          <span>サービス</span>
          <TextLink href="/services">サービス一覧へ</TextLink>
        </div>
        <div class="entries">
          <For each={services}>
            {(service) => (
              <a href={`/services#${service.id}`} class="service">
                <ServiceIcon id={service.id} />
                <div>
                  <h3>{service.title}</h3>
                  <p>{service.summary}</p>
                </div>
                <span class="round">
                  <Icon name="arrow" />
                </span>
              </a>
            )}
          </For>
        </div>
      </section>

      <section id="works">
        <div class="wrap block">
          <div>
            <div class="sectTitle">
              <h2 lang="en">Works</h2>
              <span>実績</span>
            </div>
            <TextLink href="/works">すべての実績を見る</TextLink>
            <ProjectsMore />
          </div>
          <div class="entries">
            <For each={works.filter((work) => work.featured)}>
              {(work) => <WorkArticle work={work} />}
            </For>
          </div>
        </div>
      </section>

      <section class="wrap block" id="company">
        <div class="sectTitle">
          <h2 lang="en">Company</h2>
          <span>会社概要</span>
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
              <dt>所在地</dt>
              <dd>
                {site.address.lines[0]}
                <br />
                {site.address.lines[1]}
              </dd>
            </div>
          </dl>
          <TextLink href="/company">会社概要を見る</TextLink>
        </div>
      </section>
    </>
  );
}
