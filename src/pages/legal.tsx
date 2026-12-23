import type { JSX } from "solid-js";
import { site } from "../site";

function LegalPage(props: { title: string; children: JSX.Element }): JSX.Element {
  return (
    <section class="wrap detail">
      <h1 class="ja">{props.title}</h1>
      <div class="page-body prose">{props.children}</div>
    </section>
  );
}

function PlainEmailLink(): JSX.Element {
  return <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>;
}

export function PrivacyPage(): JSX.Element {
  return (
    <LegalPage title="プライバシーポリシー">
      <p>
        {site.legalName}
        （以下「当社」）は、当社が運営するウェブサイト（以下「本サイト」）における個人情報の取り扱いについて、個人情報の保護に関する法律その他の関係法令を遵守し、次のとおり定めます。
      </p>

      <h2>1. 事業者の名称・所在地・お問い合わせ窓口</h2>
      <ul>
        <li>名称：{site.legalName}</li>
        <li>
          所在地：{site.address.postal}
          {site.address.lines.join("")}
        </li>
        <li>
          個人情報に関するお問い合わせ：
          <PlainEmailLink />
        </li>
      </ul>

      <h2>2. 取得する個人情報</h2>
      <p>
        当社は、お問い合わせのメール等を通じて、氏名、メールアドレス、件名、お問い合わせ内容などを取得する場合があります。
      </p>

      <h2>3. 利用目的</h2>
      <ul>
        <li>お問い合わせへの対応、連絡</li>
        <li>本サイトの運営・不正利用の防止に必要な対応</li>
        <li>法令に基づく対応</li>
      </ul>

      <h2>4. 第三者提供</h2>
      <p>法令に基づく場合を除き、ご本人の同意なく第三者に個人情報を提供しません。</p>

      <h2>5. 業務委託・国外での取り扱い</h2>
      <p>
        メール送信・ホスティング等の遂行にあたり、必要な範囲で個人情報の取り扱いを外部に委託することがあります。委託先が国外にある場合には、当該国において個人情報が保存・処理されることがあります。当社は、委託先の選定および監督に努めます。
      </p>

      <h2>6. 安全管理措置</h2>
      <p>
        当社は、個人情報の漏えい、滅失または毀損の防止その他の安全管理のために、必要かつ適切な措置を講じます。
      </p>

      <h2>7. 開示・訂正・利用停止等</h2>
      <p>
        個人情報の開示、訂正、削除、利用の停止等のご請求は、上記お問い合わせ窓口までご連絡ください。ご本人であることを確認のうえ、法令に従い対応します。
      </p>

      <h2>8. Cookie・アクセス解析</h2>
      <p>
        本サイトにおいて、広告配信やアクセス解析のための Cookie
        を用いた第三者のトラッキングは、現時点では行っていません。導入する場合は本ポリシーを改定し、必要に応じてお知らせします。
      </p>

      <h2>9. 本ポリシーの変更</h2>
      <p>
        法令の改正や本サイトの運営の変更等に応じ、本ポリシーを変更することがあります。変更後の内容は本サイト上に掲示した時点から効力を生じます。
      </p>
    </LegalPage>
  );
}

export function TermsPage(): JSX.Element {
  return (
    <LegalPage title="利用規約">
      <p>
        本ウェブサイト（以下「本サイト」）の利用にあたり、以下の事項にご同意いただくものとします。本規約は必要に応じて変更されることがあります。
      </p>

      <h2>第1条（適用）</h2>
      <p>
        本規約は、{site.legalName}
        （以下「当社」）が運営する本サイトの利用条件を定めるものです。
      </p>

      <h2>第2条（禁止事項）</h2>
      <ul>
        <li>法令または公序良俗に違反する行為</li>
        <li>当社または第三者の権利を侵害する行為</li>
        <li>本サイトの運営を妨害する行為</li>
        <li>不正アクセス、スクリプトによる過度な負荷の付与等</li>
      </ul>

      <h2>第3条（免責）</h2>
      <p>
        本サイトに掲載する情報の正確性には努めますが、その完全性を保証するものではありません。本サイトの利用により生じた損害について、当社の故意または重過失による場合を除き責任を負いません。
      </p>

      <h2>第4条（準拠法・管轄）</h2>
      <p>
        本規約は日本法に準拠し、本サイトに関する紛争は当社所在地を管轄する裁判所を専属的合意管轄とします。
      </p>
    </LegalPage>
  );
}

export function TokushohoPage(): JSX.Element {
  return (
    <LegalPage title="特定商取引法に基づく表記">
      <dl>
        <div>
          <dt>法人名</dt>
          <dd>{site.legalName}</dd>
        </div>
        <div>
          <dt>所在地</dt>
          <dd>
            {site.address.postal}
            <br />
            {site.address.lines.join(" ")}
          </dd>
        </div>
        <div>
          <dt>電話番号</dt>
          <dd>{site.phone}</dd>
        </div>
        <div>
          <dt>メールアドレス</dt>
          <dd>
            <PlainEmailLink />
          </dd>
        </div>
        <div>
          <dt>代表者</dt>
          <dd>{site.representative.replace(/\s/g, "")}</dd>
        </div>
        <div>
          <dt>販売価格</dt>
          <dd>各商品ページに記載</dd>
        </div>
        <div>
          <dt>支払方法</dt>
          <dd>
            <ul>
              <li>クレジットカード決済</li>
              <li>銀行振込</li>
            </ul>
          </dd>
        </div>
        <div>
          <dt>代金の支払時期</dt>
          <dd>
            <p>クレジットカード決済：クレジットカード情報入力時に決済が完了します。</p>
            <p>（引落し日は、ご契約のクレジットカード会社の締め日・支払日をご確認ください。）</p>
            <p>銀行振込：注文後3日以内</p>
          </dd>
        </div>
        <div>
          <dt>商品の引渡時期</dt>
          <dd>注文確定後、即時提供（デジタルサービス・オンラインサービス）</dd>
        </div>
        <div>
          <dt>商品の引渡方法</dt>
          <dd>メールにてアクセス情報・ライセンス等を送付</dd>
        </div>
        <div>
          <dt>返品・交換</dt>
          <dd>
            <ul>
              <li>お客様都合による返品・交換は不可</li>
              <li>商品に不備がある場合、当社負担で交換</li>
            </ul>
          </dd>
        </div>
        <div>
          <dt>販売数量</dt>
          <dd>制限なし</dd>
        </div>
        <div>
          <dt>動作環境</dt>
          <dd>各商品ページに記載</dd>
        </div>
        <div>
          <dt>商品の瑕疵に関する責任</dt>
          <dd>
            弊社のサービス・ソフトウェアに瑕疵があった場合、別に定める方法により対応いたします。ただし、本サービスの瑕疵に起因する直接的または間接的損害については、当社の故意または重大な過失による場合を除き、一切責任を負いません。
          </dd>
        </div>
      </dl>
    </LegalPage>
  );
}
