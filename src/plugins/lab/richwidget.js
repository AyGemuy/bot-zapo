// Rich bertipe widget: teks + gambar + widget geser (GenAI3PExtWidget) + tombol footer. Dikirim relay + edit susulan.
import { section, sendRichRaw, unifiedData } from "@/media/labkit.js";

const widget = (title, labels) => ({
  __typename: "GenAI3PExtWidgetPrimitive",
  header: { __typename: "GenAI3PExtWidgetStandardHeader", title },
  body: {
    __typename: "GenAI3PExtCalendarEventList",
    sections: [],
    ctas: labels.map((label, i) => ({
      __typename: "GenAI3PExtWidgetCTA",
      label,
      state: "PENDING",
      kind: "OTHER",
      tool_call_id: String(i),
      toast: { __typename: "GenAI3PExtWidgetToast", label: "OK" }
    }))
  }
});

export default {
  name: "richwidget",
  aliases: ["widget", "hscroll", "widgetblocks"],
  description: "Rich message dengan widget geser: .richwidget Judul | Menu,Profil | Info,Ping",
  category: "Tools",
  example: ".richwidget Panel Bot | Menu,Profil,Script | Ping,Runtime",
  async execute({ ctx, sock, app }) {
    const parts = String(ctx.query || "")
      .split("|")
      .map(s => s.trim());
    const title = parts[0] || app.config?.name || "Panel";
    const groups = parts.slice(1).filter(Boolean);
    const defs = (groups.length ? groups : ["Menu,Profil,Script", "Ping,Runtime"]).slice(0, 6);
    const sections = [
      section({ __typename: "FOATextPrimitive", text: `# ${title}` }),
      section({
        __typename: "GenAIMarkdownTextUXPrimitive",
        text: "Widget blocks — geser ke samping."
      }),
      {
        view_model: {
          primitives: defs.map((d, i) =>
            widget(`Blok ${i + 1}`, d.split(",").map(s => s.trim()).filter(Boolean).slice(0, 6))
          ),
          __typename: "GenAIHScrollLayoutViewModel"
        }
      }
    ];
    const link = app.config?.repo ? `https://github.com/${app.config.repo}` : "";
    if (link)
      sections.push({
        view_model: {
          primitives: [
            {
              __typename: "GenAIFooterActionPrimitive",
              cta_text: "Source Code",
              cta_type: "OPEN_URL",
              cta_url: link
            }
          ],
          __typename: "GenAIHScrollLayoutViewModel"
        }
      });
    try {
      await sendRichRaw(
        sock,
        ctx.chat,
        unifiedData({ response_id: crypto.randomUUID(), sections })
      );
    } catch (e) {
      await ctx.fail(`Rich widget gagal: ${e?.message || e}`);
    }
  }
};
