import { sharedConfig, type JSX } from "solid-js";
import { renderToString } from "solid-js/web";
import { islands, type IslandName } from "../islands";

/** ビルド時専用。周囲は hydrate しないので、部品ごとに独立した ID で描画して埋め込む。 */
export function Island(props: { name: IslandName; path: string }): JSX.Element {
  const Component = islands[props.name];
  const outer = sharedConfig.context;
  const html = renderToString(() => <Component path={props.path} />, { renderId: props.name });
  sharedConfig.context = outer;
  return <div class="island" data-island={props.name} data-path={props.path} innerHTML={html} />;
}
