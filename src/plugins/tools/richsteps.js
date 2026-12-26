// Rich "Steps" (GenAIStepThoughtEntry) dalam layar tertanam.
import { AIRich } from "@/client/msg-builder.js";
import "@/client/rich-extra.js";

const isUrl = s => /^https?:\/\//i.test(s);
const isImage = s => isUrl(s) && /\.(jpe?g|png|webp)(\?|$)/i.test(s);

export function parseSteps(text) {
  return String(text)
    .split(/\n| ; /)
    .map(line => line.split("|").map(x => x.trim()).filter(Boolean))
    .filter(p => p.length)
    .map(([header, ...rest]) => {
      const images = rest.filter(isImage);
      const links = rest.filter(x => isUrl(x) && !isImage(x));
      const body = rest.filter(x => !isUrl(x)).join("\n");
      return {
        __typename: "GenAIStepThoughtEntry",
        header,
        ...(body ? { body } : {}),
        ...(links.length ? { sources: links.map(url => ({ __typename: "GenAIStepWebLinkSource", url, title: new URL(url).hostname, favicon_url: new URL("/favicon.ico", url).href })) } : {}),
        ...(images.length ? { artifacts: images.map(url => ({ __typename: "GenAIImagePrimitive", asset_query_status: "FETCHED", preview_image: { url, mime_type: "image/jpeg", width: 800, height: 450 }, full_image: { url, mime_type: "image/jpeg", width: 1600, height: 900 } })) } : {})
      };
    });
}

export default {
  name: "steps",
  aliases: ["richsteps", "langkah"],
  description: "Kirim pesan rich berisi daftar langkah (judul | isi | tautan | gambar)",
  category: "Tools",
  example: ".steps Seduh kopi | Panaskan air 90°C\nTuang | Perlahan | https://en.wikipedia.org/wiki/Coffee",
  async execute({ ctx, sock }) {
    const input = ctx.query || ctx.quoted?.text || "";
    const steps = parseSteps(input);
    if (!steps.length)
      return ctx.usage(`${ctx.prefix || "."}steps Judul | isi | https://tautan | https://gambar.jpg\n(satu langkah per baris)`);
    const rich = new AIRich(sock);
    rich.addMetadata(`${steps.length} langkah`);
    rich.addEmbeddedScreen({
      __typename: "FOAUnifiedResponseEmbeddedScreen",
      title: "Langkah",
      content: [{ __typename: "FOAEmbeddedScreenContentTabbed", tabs: [{ __typename: "FOAUnifiedResponseTab", id: "steps", tab_header: "Steps", sections: [], step_entries: steps }] }]
    });
    return rich.send(ctx.chat || ctx.id);
  }
};
