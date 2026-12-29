import * as sections from "@/client/rich-sections.js";
// Pelengkap rich (selaras pustaka acuan AIRich/Button/Payment/Order/Event/…):
//  1) metode add* tambahan pada AIRich   2) metode sock.sendRich*/sendBot*/sendPayment… (attachRichExtras)
import crypto from "node:crypto";
import * as wa from "@/client/wa/index.js";
import { AIRich, Button, richKit, richKitInternals } from "@/client/msg-builder.js";
import { newMsgId, relayRich } from "@/client/wa/rich-relay.js";

const { Toolkit } = richKitInternals;
const P = AIRich.prototype;
const BOT = "867051314767696@bot";
const expMs = () => String(Date.now() + 30 * 864e5);
const first = (...v) => v.find(x => x != null && String(x).length > 0);
const sec = (name, data) => richKit.newLayout(name, data, { __typename: "GenAIUnifiedResponseSection" });
const note = (r, text) => {
  if (text) r._submessages.push({ messageType: 2, messageText: String(text) });
};
/** Sumber gaya acuan ({url,title,favicon}) → format AIRich.addSource ([ikon, url, teks]). */
const toSrc = list => (list ?? []).map(x => (Array.isArray(x) ? x : typeof x === "string" ? ["", x, ""] : [x.favicon ?? x.faviconCdnUrl ?? "", x.url ?? x.sourceProviderUrl ?? "", x.title ?? x.sourceTitle ?? ""]));
const strT = rows => (rows ?? []).map(r => (Array.isArray(r) ? r.map(c => String(c ?? "")) : r));
const unified = r => {
  r._needsUnified = true;
  return r;
};

/* ───────────────── primitif ───────────────── */
export const mkImage = (input, exp = expMs()) => {
  const img = typeof input === "string" ? { url: input } : input;
  const prev = first(img.previewUrl, img.preview_url, img.imagePreviewUrl, img.url) ?? "";
  const full = first(img.highResUrl, img.imageHighResUrl, img.fullUrl, img.url, prev);
  const dp = first(img.darkModePreviewUrl, prev);
  const df = first(img.darkModeHighResUrl, dp);
  const mime = img.mimeType ?? img.mime_type ?? (/\.png$/i.test(img.url ?? "") ? "image/png" : "image/jpeg");
  const w = Number(img.width ?? 600), h = Number(img.height ?? 400);
  const m = u => ({ url: u, url_fallback: u, mime_type: mime, expiration_timestamp_ms: exp, width: w, height: h });
  return {
    __typename: "GenAIImagePrimitive",
    preview_image: m(prev), full_image: m(full), dark_mode_preview_image: m(dp), dark_mode_full_image: m(df),
    asset_query_status: "FETCHED"
  };
};
export const mkImagine = ({ mediaType = "video", url = "", thumbnail, mimeType, fileLength = 0, duration = 0, status = "GENERATING", estimatedMs, imagineType } = {}) => {
  const type = String(mediaType).toLowerCase() === "image" ? "IMAGE" : "ANIMATE";
  const p = {
    __typename: "GenAIImaginePrimitive",
    media: { url, mime_type: mimeType ?? (type === "IMAGE" ? "image/jpeg" : "video/mp4"), file_length: fileLength, duration },
    imagine_type: imagineType ?? type,
    status: { status: String(status).toUpperCase() }
  };
  if (estimatedMs != null) p.status.estimated_completion_time = Math.floor((Date.now() + Number(estimatedMs)) / 1e3);
  if (thumbnail) p.thumbnail = { raw_media: thumbnail };
  return p;
};
const md = (text, entities = []) => ({ __typename: "GenAIMarkdownTextUXPrimitive", text, ...(entities.length ? { inline_entities: entities } : {}) });
const pill = t => ({ __typename: "GenAIFollowUpSuggestionPillPrimitive", prompt_text: t });
const mkWidget = (ctas, title = "") => ({
  __typename: "GenAI3PExtWidgetPrimitive",
  header: { __typename: "GenAI3PExtWidgetStandardHeader", title },
  body: {
    __typename: "GenAI3PExtCalendarEventList",
    ctas: ctas.map(c => ({
      __typename: "GenAI3PExtWidgetCTA", label: c.label, state: "PENDING", kind: c.kind ?? "OTHER",
      tool_call_id: c.tool_call_id ?? c.id ?? crypto.randomBytes(8).toString("hex"),
      toast: { __typename: "GenAI3PExtWidgetToast", label: c.toast ?? "" }
    })),
    sections: []
  }
});
const footerAction = d => ({ __typename: "GenAIFooterActionPrimitive", cta_text: d.cta_text ?? d.text ?? "", cta_type: d.cta_type ?? "OPEN_URL", cta_url: d.cta_url ?? d.url ?? "" });

/* ───────────────── AIRich.prototype ───────────────── */
P.setBotJid = function (jid) { this._botJid = jid; return this; };
P.addGrid = function (items) {
  if (!Array.isArray(items) || items.length < 2) throw new Error("addGrid requires at least 2 items");
  this._sections.push(sec("Grid", items.map(i => mkImage(i)))); return unified(this);
};
P.addVideoGrid = function (videos) {
  if (!Array.isArray(videos) || videos.length < 2) throw new Error("addVideoGrid requires at least 2 videos");
  const prims = videos.map(v => {
    const it = typeof v === "string" ? {} : v;
    const url = typeof v === "string" ? v : v?.url ?? v?.videoUrl ?? "";
    return {
      __typename: "GenAIVideoPrimitive", reels_url: url, reels_title: it.title, thumbnail_url: it.thumbnailUrl ?? it.thumbnail,
      creator: it.creator, avatar_url: it.avatarUrl, likes_count: it.likes, comments_count: it.comments, shares_count: it.shares, is_verified: it.isVerified,
      video_delivery_response: {
        __typename: "GenAIVideoDeliveryResponse",
        progressive_urls: (it.progressiveUrls ?? []).map(u => ({ progressive_url: u, __typename: "GenAIProgressiveUrlResponse" })),
        dash_manifests: (it.dashManifests ?? []).map(m => ({ manifest_xml: m, __typename: "GenAIDashManifestResponse" }))
      }
    };
  });
  this._sections.push(sec("Grid", prims)); return unified(this);
};
P.addImagine = function (input = {}) { this._sections.push(sec("Single", mkImagine(input))); return unified(this); };
P.addInlineImage = function (url, alignment = "center") {
  this._sections.push(sec("Single", { __typename: "GenAIInlineImageUXPrimitive", image: { __typename: "GenAIMediaItem", mime_type: "image/jpeg", url }, alignment }));
  return unified(this);
};
P.addHtml = function (html, trustedSources = []) {
  this._sections.push(sec("Single", { __typename: "FOAHtmlPrimitiveDemoDONOTUSE", trusted_sources: trustedSources, payload: String(html).trim() }));
  return unified(this);
};
/** Layar tertanam (tab HTML). tabs: string | {title,html,url,trustedSources} | array. */
P.addRichHtml = function (tabs, title = "Preview") {
  const items = typeof tabs === "string" ? [{ title: "HTML", html: tabs }] : Array.isArray(tabs) ? tabs : [tabs];
  const embedded = items.map((t, i) => ({
    id: t.id ?? `tab_${i}`, tab_header: t.title ?? t.tab_header ?? `HTML ${i + 1}`,
    sections: [sec("Single", { __typename: "GenAIaeacdsnwHtmlPrimitive", payload: String(t.html ?? "").trim(), url: t.url ?? "", trusted_sources: t.trustedSources ?? [] })],
    step_entries: []
  }));
  this.addEmbeddedScreen({ title, content: [{ __typename: "FOAIDNixelButtonSheets", tabs: embedded }] });
  this._sections.push(sec("Single", md(`> ${title}`)));
  this._botMeta = { ...(this._botMeta ?? {}), capabilities: { ...this._caps(), richResponseEmbeddedScreens: true } };
  return unified(this);
};
P._caps = function () {
  return { richResponseUnifiedResponse: true, richResponseEmbeddedScreens: true, richResponseInlineLinksEnabled: true, richResponseUrBloksEnabled: true, richResponseUrImagine: true, richResponseUrReasoning: true, ...(this._botMeta?.capabilities ?? {}) };
};
P.addEmbeddedScreen = function (screen) { (this._embeddedScreens ||= []).push(screen); return unified(this); };
P.addRawSections = function (sections, submessages = []) {
  sections.forEach(s => this._sections.push(s));
  submessages.forEach(s => s && this._submessages.push(s));
  return unified(this);
};
P.addMap = function (locations) {
  const prims = locations.map(l => ({ __typename: "GenAIMapPrimitive", latitude: l.latitude, longitude: l.longitude, name: l.name ?? "", address: l.address ?? "" }));
  this._sections.push(sec(prims.length === 1 ? "Single" : "VStack", prims.length === 1 ? prims[0] : prims));
  return unified(this);
};
P.addRichMap = function ({ centerLatitude, centerLongitude, latitudeDelta, longitudeDelta, annotations = [], showInfoList = false } = {}) {
  if (centerLatitude == null || centerLongitude == null) throw new TypeError("addRichMap requires centerLatitude and centerLongitude");
  this._submessages.push({
    messageType: 7, // AI_RICH_RESPONSE_MAP
    mapMetadata: {
      centerLatitude, centerLongitude,
      ...(latitudeDelta != null ? { latitudeDelta } : {}), ...(longitudeDelta != null ? { longitudeDelta } : {}),
      showInfoList: !!showInfoList,
      annotations: annotations.map((a, i) => ({ annotationNumber: a.annotationNumber ?? i + 1, latitude: a.latitude, longitude: a.longitude, title: a.title ?? "", body: a.body ?? "" }))
    }
  });
  const a0 = annotations[0];
  this._sections.push(sec("Single", { __typename: "GenAIMapPrimitive", latitude: a0?.latitude ?? centerLatitude, longitude: a0?.longitude ?? centerLongitude, name: a0?.title ?? "", address: a0?.body ?? "" }));
  return unified(this);
};
P.addRichMenu = function ({ header = {}, body = {}, footer = {} } = {}) {
  if (header.title) this._sections.push(sec("Single", { __typename: "FOATextPrimitive", text: `# ${header.title}` }));
  if (header.image?.url) this._sections.push(sec("Single", header.image.inline ? { __typename: "GenAIInlineImageUXPrimitive", image: { __typename: "GenAIMediaItem", mime_type: "image/jpeg", url: header.image.url }, alignment: "center" } : mkImage(header.image)));
  if (header.disclaimer) this._sections.push(sec("Single", md(header.disclaimerText || " ")));
  const cards = Array.isArray(body.cards) ? body.cards : [], buttons = Array.isArray(body.buttons) ? body.buttons : [];
  if (cards.length) this._sections.push(sec(body.carousel ? "HScroll" : "ActionRow", cards.map(c => mkWidget(c.buttons ?? [], c.title ?? ""))));
  else if (buttons.length) this._sections.push(sec("Single", mkWidget(buttons, body.title ?? "")));
  if (footer.text || footer.url) this._sections.push(sec("ActionRow", [footerAction(footer)]));
  return unified(this);
};
P.addDynamic = function ({ url, type = "GIF", version, loopCount } = {}) {
  if (!url) throw new TypeError("addDynamic requires a url");
  const img = String(type).toUpperCase() === "IMAGE";
  this._submessages.push({ messageType: 8, dynamicMetadata: { type: img ? 1 : 2, url, ...(version != null ? { version } : {}), ...(loopCount != null ? { loopCount } : {}) } });
  this._sections.push(sec("Single", { __typename: "GenAIDynamicMediaPrimitive", url, mime_type: img ? "image/jpeg" : "image/gif", ...(loopCount != null ? { loop_count: loopCount } : {}) }));
  return unified(this);
};
P.addLabel = function (text, variant = "POSITIVE", { backgroundColor = "#FF0000FF", textColor = "#000000FF" } = {}) {
  this._sections.push(sec("Single", { __typename: "GenAILabelPrimitive", text: String(text), variant, background_color_override: backgroundColor, text_color_override: textColor }));
  return unified(this);
};
P.addInlineLinks = function (links = []) {
  let text = ""; const ents = [];
  links.forEach((l, i) => {
    const key = `INLINE_HYPERLINK_${i}`, dn = l.text || l.displayName || l.url || "";
    text += `{{${key}}}${dn}{{/${key}}}`;
    ents.push({ key, metadata: { display_name: dn, is_trusted: l.isTrusted !== false, url: l.url || "", __typename: "GenAIInlineLinkItem" } });
  });
  this._sections.push(sec("Single", md(text, ents)));
  return unified(this);
};
P.addSocialProfile = function ({ username = "", platform = "GENERIC", title = "", subtitle = "", imageUrl = "", entityId, entityUrl, entityType, fullName = "", isVerified = false, resultText = "See results" } = {}) {
  if (!username) throw new TypeError("addSocialProfile requires a username");
  const plat = String(platform).toUpperCase();
  const url = entityUrl ?? `https://www.${String(platform).toLowerCase()}.com/${encodeURIComponent(username)}`;
  const id = String(entityId ?? username);
  this._sections.push(
    { view_model: { primitives: [{ __typename: "GenAICompactEntityPrimitive", title, subtitle, ...(imageUrl ? { image: { url: imageUrl, mime_type: "image/png" } } : {}), entity_id: id, entity_url: url, entity_type: "WEBSITE", action_type: "OPEN_URL", is_verified: !!isVerified }], __typename: "GenAIActionRowLayoutViewModel" } },
    { view_model: { primitives: [{ type: "HORIZONTAL_LINE", __typename: "GenAIDividerPrimitive" }], __typename: "GenAIVStackLayoutViewModel" } },
    { view_model: { primitives: [{ __typename: "GenAISpacerPrimitive" }, md(`# {{social_entity_1}}${resultText}\0{{/social_entity_1}}    `, [{ key: "social_entity_1", metadata: { __typename: "GenAISocialEntityItem", entity_id: id, entity_name: username, entity_full_name: fullName, platform: plat, entity_picture_url: imageUrl, entity_url: url, entity_type: entityType ?? (plat === "INSTAGRAM" ? "IG_PROFILE" : "SOCIAL_PROFILE"), is_verified: !!isVerified } }]), { __typename: "GenAISpacerPrimitive" }], __typename: "GenAIActionRowLayoutViewModel" } }
  );
  return unified(this);
};
P.addInstagramProfile = function (d = {}) {
  return this.addSocialProfile({ platform: "INSTAGRAM", entityType: "IG_PROFILE", entityUrl: d.entityUrl ?? (d.username ? `https://www.instagram.com/${encodeURIComponent(d.username)}` : ""), ...d });
};
P.addAddonAction = function (type, primitives, alignment = "END") {
  this._sections.push(sec("AddonAction", primitives));
  const last = this._sections.at(-1).view_model;
  last.__typename = "GenAIAddonActionLayoutViewModel"; last.addon_action_type = type; last.addon_action_alignment = alignment;
  return this; // tidak memaksa unified: pada format native dilewati, sama seperti .ping
};
P.addCopyAction = function (text, label, alignment = "END") { return this.addAddonAction("COPY_TO_CLIPBOARD", [md(String(label ?? text))], alignment); };
P.addSuggestPrompts = function (suggestions, opts = {}) {
  if (!Array.isArray(suggestions) || !suggestions.length) throw new Error("addSuggestPrompts requires at least one suggestion");
  this._botMeta = { ...(this._botMeta ?? {}), suggestedPromptMetadata: { suggestedPrompts: suggestions.map(String), ...(opts.selectedPromptIndex != null ? { selectedPromptIndex: opts.selectedPromptIndex } : {}), ...(opts.selectedPromptId != null ? { selectedPromptId: String(opts.selectedPromptId) } : {}) } };
  this._sections.push(sec("ActionRow", suggestions.map(s => pill(String(s)))));
  note(this, `💡 ${suggestions.join(" • ")}`);
  return this;
};
P.addSources = function (sources = []) {
  if (!Array.isArray(sources) || !sources.length) throw new Error("addSources requires at least one source");
  this._botSources = sources.map((s, i) => ({ provider: s.provider ?? 0, thumbnailCdnUrl: s.thumbnailCdnUrl ?? s.thumbnail ?? "", sourceProviderUrl: s.sourceProviderUrl ?? s.url ?? "", sourceQuery: s.sourceQuery ?? s.query ?? "", faviconCdnUrl: s.faviconCdnUrl ?? s.favicon ?? "", citationNumber: s.citationNumber ?? i + 1, sourceTitle: s.sourceTitle ?? s.title ?? "" }));
  return this.addSource(toSrc(sources));
};
P.addVerticalAlbum = function (items) {
  if (!Array.isArray(items) || items.length < 2) throw new Error("addVerticalAlbum requires at least 2 items");
  const prims = items.map(item => {
    if ((item?.type || (item?.video ? "video" : "image")) === "video") {
      const v = item.video || item;
      return mkImagine({ mediaType: "video", url: typeof v === "string" ? v : v?.url || "", mimeType: v?.mimeType, fileLength: v?.fileLength, duration: v?.duration, status: "READY" });
    }
    const img = typeof (item?.image || item) === "string" ? { url: item?.image || item } : item?.image || item;
    if (!img?.url) throw new Error("Each vertical album image item requires a URL");
    return { ...mkImage(img), display_mode: "FULL_WIDTH", full_width: true };
  });
  this._sections.push({ view_model: { primitives: prims, display_mode: "FULL_WIDTH", full_width: true, __typename: "GenAIVStackLayoutViewModel" } });
  return unified(this);
};
P.addPttTranscript = function (transcript) {
  if (!transcript) throw new Error("addPttTranscript requires a transcript string");
  this._botMeta = { ...(this._botMeta ?? {}), pttPromptMetadata: { transcript: String(transcript) } };
  return this.addMetadata(`🎤 _${transcript}_`);
};

/* ───────────────── aiRichFromObject ───────────────── */
export function aiRichFromObject(client, jid, data = {}, opts = {}) {
  const r = new AIRich(client);
  if (data.botJid) r.setBotJid(data.botJid);
  if (data.title) r.setTitle(data.title);
  const one = p => {
    const t = p.type;
    if (t === "text") r.addText(p.content ?? p.text);
    else if (t === "code") r.addCode(p.language ?? "", p.content ?? p.code);
    else if (t === "table") r.addTable(strT(p.table));
    else if (t === "image") r.addImage(p.url ?? p.image);
    else if (t === "grid") r.addGrid(p.items ?? p.images);
    else if (t === "videoGrid") r.addVideoGrid(p.items ?? p.videos);
    else if (t === "imagine") r.addImagine(p);
    else if (t === "sources") r.addSource(toSrc(p.sources));
    else if (t === "divider") r.addDivider();
    else if (t === "spacer") r.addSpacer(p.spacing);
    else if (t === "tip") r.addTip(p.content ?? p.text);
    else if (t === "meta") r.addMetadata(p.content ?? p.text);
    else if (t === "foa") r.addFOAText(p.content ?? p.text);
    else if (t === "html") r.addHtml(p.html, p.trustedSources);
    else if (t === "richHtml") r.addRichHtml(p.tabs ?? p.html, p.title);
    else if (t === "copy") r.addCopyAction(p.text, p.label, p.alignment);
    else if (t === "social") r.addSocialProfile(p);
    else if (t === "rawSections") r.addRawSections(p.sections, p.submessages);
    else if (t === "primitive" && typeof sections[`${p.name}Section`] === "function")
      r.addPrimitive(sections[`${p.name}Section`](...(p.args ?? [p.data])), p.fallback);
  };
  if (data.parts) data.parts.forEach(one);
  else {
    (data.texts ?? (data.text ? [data.text] : [])).forEach(t => r.addText(t));
    if (data.codes) data.codes.forEach(c => r.addCode(c.language ?? data.language ?? "", c.code ?? c.content));
    else if (data.code) {
      const c = typeof data.code === "string" ? data.code : data.code.code ?? data.code.content;
      r.addCode(typeof data.code === "string" ? data.language ?? "" : data.code.language ?? data.language ?? "", c);
    }
    if (data.table) r.addTable(strT(data.table));
    else if (data.headers && data.rows) r.addTable(strT([data.headers, ...data.rows]));
    (data.images ?? []).forEach(i => r.addImage(i.url ?? i));
    if (data.image) r.addImage(data.image.url ?? data.image);
    if (data.grid) r.addGrid(data.grid);
    if (data.videoGrid) r.addVideoGrid(data.videoGrid);
    if (data.reels) r.addReels(data.reels);
    if (data.imagine) r.addImagine(typeof data.imagine === "object" ? data.imagine : { url: data.imagine });
    if (data.sources) r.addSource(toSrc(data.sources));
    if (data.botSources) r.addSources(data.botSources);
    if (data.richMap) r.addRichMap(data.richMap);
    if (data.dynamic) r.addDynamic(data.dynamic);
    if (data.suggestPrompts) r.addSuggestPrompts(Array.isArray(data.suggestPrompts) ? data.suggestPrompts : data.suggestPrompts.suggestions, data.suggestPrompts);
    if (data.pttTranscript) r.addPttTranscript(data.pttTranscript);
    if (data.instagramProfile) r.addInstagramProfile(data.instagramProfile);
    if (data.latex) {
      if (data.latexText) r.addText(data.latexText);
      (Array.isArray(data.latex) ? data.latex : [data.latex]).forEach(l => r.addLatex(l.expression ?? l.latexExpression ?? l));
    }
    if (data.html) r.addHtml(data.html, data.trustedSources);
    if (data.richHtml) r.addRichHtml(data.richHtml, data.richHtmlTitle);
    if (data.copyText) r.addCopyAction(data.copyText, data.copyLabel, data.copyAlignment);
    if (data.social) r.addSocialProfile(data.social);
    if (data.suggest) r.addSuggest(data.suggest);
    if (data.tip) r.addTip(data.tip);
    if (data.metadata ?? data.meta) r.addMetadata(data.metadata ?? data.meta);
    if (data.footer) r.addFOAText(data.footer);
    if (data.rawSections) r.addRawSections(data.rawSections, data.rawSubmessages);
  }
  return r.send(jid, opts);
}

/* ───────────────── sock.* ───────────────── */
export function attachRichExtras(S) {
  const def = (n, f) => { if (typeof S[n] !== "function") S[n] = f; };
  const uid = () => S.user?.id;
  const rich = () => new AIRich(S);
  const build = (jid, content, o = {}) => wa.buildMsg(jid, content, { userJid: uid(), ...o });
  const rel = async (jid, msg, extra = {}) => { await S.relayMessage(jid, msg.message, { messageId: msg.key.id, ...extra }); return msg; };

  def("airich", o => new AIRich(S, o));
  def("button", () => new Button(S));
  def("sendRichFromObject", (jid, data, o = {}) => aiRichFromObject(S, jid, data, o));
  def("sendRichTable", (jid, title, headers, rows, quoted, o = {}) => { const r = rich().setTitle(title || ""); if (o.text) r.addText(o.text); r.addTable(strT([headers, ...rows])); return r.send(jid, { quoted, ...o }); });
  def("sendRichList", (jid, title, items, quoted, o = {}) => { const r = rich().setTitle(title || ""); r.addTable(strT([["Key", "Value"], ...items])); return r.send(jid, { quoted, ...o }); });
  def("sendRichCode", (jid, code, quoted, o = {}) => { const r = rich(); if (o.title) r.setTitle(o.title); if (o.text) r.addText(o.text); r.addCode(o.language ?? "javascript", code); return r.send(jid, { quoted, ...o }); });
  def("sendCodeBlock", (jid, code, quoted, o = {}) => S.sendRichCode(jid, code, quoted, o));
  def("sendCodeBlockV2", (jid, code, quoted, o = {}) => S.sendRichCode(jid, code, quoted, o));
  def("sendTable", (jid, title, headers, rows, quoted, o = {}) => S.sendRichTable(jid, title, headers, rows, quoted, o));
  def("sendTableV2", (jid, arr, quoted, o = {}) => { const r = rich(); if (o.headerText) r.setTitle(o.headerText); if (o.text) r.addText(o.text); r.addTable(strT(arr)); return r.send(jid, { quoted, ...o }); });
  def("sendList", (jid, title, items, quoted, o = {}) => S.sendRichList(jid, title, items, quoted, o));
  def("sendLink", (jid, text, links, quoted, o = {}) => { const r = rich(); if (o.headerText) r.setTitle(o.headerText); r.addText(text); r.addSource(toSrc(links.map(u => ({ url: u, title: new URL(u).hostname })))); return r.send(jid, { quoted, ...o }); });
  def("sendLinkV2", (jid, text, links, quoted, o = {}) => { const r = rich(); if (o.headerText) r.setTitle(o.headerText); r.addText(text); r.addSource(toSrc(links)); return r.send(jid, { quoted, ...o }); });
  def("sendLatex", (jid, exprs, quoted, o = {}) => { const r = rich(); if (o.headerText) r.setTitle(o.headerText); if (o.text) r.addText(o.text); (exprs ?? []).forEach(e => r.addLatex(e.latexExpression ?? e.expression ?? e)); return r.send(jid, { quoted, ...o }); });
  def("sendRichLatex", (jid, quoted, o = {}) => S.sendLatex(jid, o.expressions ?? [], quoted, o));
  def("sendRichLatexImage", (jid, o = {}) => S.sendLatex(jid, o.expressions ?? [], undefined, { text: o.text, headerText: o.headerText }));
  def("sendRichLabel", (jid, text, o = {}) => rich().addLabel(text, o.variant, o).send(jid, o));
  def("sendInlineLinks", (jid, links, o = {}) => rich().addInlineLinks(links).send(jid, o));
  def("sendVerticalAlbum", (jid, items, o = {}) => rich().addVerticalAlbum(items).send(jid, o));
  def("sendVerticalAlbumMessage", (jid, d, o = {}) => S.sendVerticalAlbum(jid, d.items ?? d.verticalAlbumMessage ?? d, o));
  def("sendGridImageMessage", (jid, d, o = {}) => rich().addGrid(d.imageUrls ?? d.images ?? d.gridImageMessage ?? d).send(jid, o));
  def("sendVideoGridMessage", (jid, d, o = {}) => rich().addVideoGrid(d.videos ?? d.videoGridMessage ?? d).send(jid, o));
  def("sendRichMap", (jid, mo, o = {}) => rich().addRichMap(mo).send(jid, o));
  def("sendDynamic", (jid, d, o = {}) => rich().addDynamic(d).send(jid, o));
  def("sendBotPromptSuggestions", (jid, c = {}, o = {}) => { const r = rich(); if (c.text) r.addText(c.text); r.addSuggestPrompts(c.suggestions ?? [], c); return r.send(jid, o); });
  def("sendBotSources", (jid, c = {}, o = {}) => { const r = rich(); if (c.text) r.addText(c.text); r.addSources(c.sources ?? []); return r.send(jid, o); });
  def("sendBotPttTranscript", (jid, c = {}, o = {}) => { const r = rich(); if (c.text) r.addText(c.text); r.addPttTranscript(c.transcript); return r.send(jid, o); });
  def("sendInstagramProfile", (jid, d, o = {}) => rich().addInstagramProfile(d).send(jid, o));
  def("sendUnifiedResponse", (jid, sections, subs = [], o = {}) => rich().addRawSections(sections, subs).send(jid, o));
  def("sendRichGeneration", async (jid, o = {}) => { const r = rich(); if (o.text) r.addText(o.text); r.addImagine(o); const sent = await r.send(jid, o); return { msg: sent, responseId: r._responseId }; });
  def("sendRichButtonGrid", (jid, g = {}, o = {}) => {
    if (!g.cards?.length) throw new Error("sendRichButtonGrid expects at least one card");
    return S.sendMessage(jid, { ...(g.text ? { text: g.text } : {}), ...(g.footer ? { footer: g.footer } : {}), cards: g.cards }, o);
  });
  def("sendRichMessage", (jid, data, quoted, o = {}) => aiRichFromObject(S, jid, data, { quoted, ...o }));
  def("captureAiRich", msg => {
    const rr = msg?.botForwardedMessage?.message?.richResponseMessage ?? msg?.richResponseMessage;
    if (!rr?.unifiedResponse?.data) return null;
    const raw = Buffer.isBuffer(rr.unifiedResponse.data) ? rr.unifiedResponse.data.toString() : Buffer.from(rr.unifiedResponse.data, "base64").toString();
    return { submessages: rr.submessages ?? [], sections: JSON.parse(raw), contextInfo: rr.contextInfo ?? {}, messageType: rr.messageType ?? 1 };
  });
  def("relayAiRich", (jid, cap, o = {}) => {
    const r = rich(); r.addRawSections(cap.sections?.sections ?? [], cap.submessages ?? []);
    if (cap.sections?.response_id) r.setResponseId(cap.sections.response_id);
    return r.send(jid, o);
  });
  def("captureAndResendRichResponse", (jid, msg, quoted, o = {}) => {
    const cap = S.captureAiRich(msg?.message ?? msg);
    if (!cap) throw new Error("captureAndResendRichResponse: no unifiedResponse data in message");
    return S.relayAiRich(jid, cap, { quoted, ...o });
  });

  // perencanaan bot / tool result
  const planWrap = (text, { botJid = BOT, steps, title, eta, capabilities, extraMeta } = {}) => ({
    messageContextInfo: { botMetadata: { ...(capabilities ? { capabilityMetadata: { capabilities } } : {}), ...(steps ? { progressIndicatorMetadata: { progressDescription: title, stepsMetadata: steps, ...(eta ? { estimatedCompletionTime: eta } : {}) } } : {}), ...(extraMeta ?? {}) } },
    botForwardedMessage: { message: { richResponseMessage: { messageType: 1, submessages: [{ messageType: 2, messageText: text }], contextInfo: { isForwarded: true, forwardingScore: 1, forwardedAiBotMessageInfo: { botJid }, forwardOrigin: 4 } } } }
  });
  const AGENTIC = 1, QUERY_PLAN = 5; // BotCapabilityType (nilai enum acuan)
  def("sendBotPlan", async (jid, c = {}, o = {}) => {
    const { text = "Execution plan", title = "Execution plan", steps = [], estimatedCompletionTime, botJid = BOT } = c;
    if (!steps.length) throw new Error("sendBotPlan requires at least one step");
    const st = { executing: 2, finished: 3, completed: 3 };
    const norm = steps.map((s, i) => ({ statusTitle: String(s.title || s.name || `Step ${i + 1}`), statusBody: String(s.body || s.description || ""), status: st[s.status] ?? 1, isReasoning: s.isReasoning === true, isEnhancedSearch: s.isEnhancedSearch === true }));
    return rel(jid, build(jid, planWrap(text, { botJid, steps: norm, title, eta: estimatedCompletionTime, capabilities: [AGENTIC, QUERY_PLAN] })));
  });
  def("sendBotPlanning", async (jid, c = {}, o = {}) => {
    const { text = "Execution plan", steps = [], botJid = BOT } = c;
    const lines = [text, ...steps.map(s => (typeof s === "string" ? s : `${s.title || s.name || "Step"}${s.body ? `: ${s.body}` : ""}`))];
    const msg = build(jid, { botForwardedMessage: { message: { richResponseMessage: { messageType: 1, submessages: lines.map(t => ({ messageType: 2, messageText: t })), contextInfo: { isForwarded: true, forwardingScore: 1, forwardedAiBotMessageInfo: { botJid }, forwardOrigin: 4 } } } } });
    return relayRich(S, jid, msg, o);
  });
  def("sendBotToolResult", (jid, c = {}) => rel(jid, build(jid, planWrap(c.text ?? "Tool result", { botJid: c.botJid ?? BOT, capabilities: [AGENTIC, QUERY_PLAN], extraMeta: { resolvedToolCallMetadata: { toolCallId: c.toolCallId ?? `tool-${Date.now()}`, resolutionDataSerialized: c.resolutionDataSerialized ?? JSON.stringify(c.resolutionData ?? {}) } } }))));

  def("sendMetaAI", async (a, b, c = {}) => {
    let text, opts = c, you;
    if (typeof b === "string") { text = b; you = a; } else { text = a; opts = b || {}; you = opts.yourJid || ""; }
    const jid = opts.jid || BOT;
    const id = newMsgId(S, jid);
    const message = {
      extendedTextMessage: { text, previewType: 0, contextInfo: { botMessageSharingInfo: { botEntryPointOrigin: 0, forwardScore: 0 } } },
      messageContextInfo: { deviceListMetadata: { senderKeyHash: opts.senderKeyHash || crypto.randomBytes(8).toString("base64"), senderTimestamp: opts.senderTimestamp || String(Math.floor(Date.now() / 1e3)) }, deviceListMetadataVersion: 2, messageSecret: opts.messageSecret || crypto.randomBytes(32), botMetadata: { botThreadInfo: { serverInfo: { title: text.slice(0, 50) }, clientInfo: { type: 0 } } } }
    };
    await S.relayMessage(jid, message, { messageId: id });
    return id;
  });
  def("aiPrompt", (jid, prompt, o = {}) => {
    const { timeout = 6e4, botUser = BOT } = o;
    return new Promise((resolve, reject) => {
      let promptId, done = false;
      const fin = (fn, v) => { if (done) return; done = true; clearTimeout(t); S.ev.off("messages.upsert", on); fn(v); };
      const t = setTimeout(() => fin(reject, new Error(`aiPrompt timed out after ${timeout}ms in ${jid}`)), timeout);
      const on = ({ messages }) => { for (const m of messages ?? []) { const from = String(m.key?.participant || m.key?.remoteJid || "").replace(/:\d+/, ""); if (!m.key?.fromMe && m.key?.remoteJid === jid && (from === botUser || from.endsWith("@bot") || (promptId && Object.values(m.message ?? {})[0]?.contextInfo?.stanzaId === promptId))) return fin(resolve, m); } };
      S.ev.on("messages.upsert", on);
      S.sendMessage(jid, { text: prompt, ...(String(jid).endsWith("@g.us") ? { mentions: [botUser] } : {}) }).then(r => { promptId = r?.key?.id; }, e => fin(reject, e));
    });
  });
  def("sendAsMimic", async (jid, content, mimicJid, o = {}) => {
    if (!o.admin && !o.mimicPermission) throw new Error("sendAsMimic requires admin: true");
    const full = build(jid, content);
    full.key = { remoteJid: jid, fromMe: false, id: newMsgId(S, jid), participant: mimicJid };
    await S.relayMessage(jid, full.message, { messageId: full.key.id, ...(o.additionalAttributes ? { additionalAttributes: o.additionalAttributes } : {}) });
    return full;
  });
  def("sendStatus", (content, o = {}) => {
    const list = o.statusJidList || content?.statusJidList || S.statusJidList || [];
    if (!list.length) throw new Error("sendStatus requires statusJidList");
    return S.sendMessage("status@broadcast", { ...content, status: true }, { ...o, broadcast: true, statusJidList: list });
  });
  def("sendWhatsAppFlow", (jid, flow = {}, o = {}) => {
    const { text, footer, image, caption, ...fo } = flow;
    const b = new Button(S);
    if (text || fo.cta) b.setBody(text || fo.cta);
    if (footer) b.setFooter(footer);
    b.addFlow(fo, fo.cta || "Buka");
    return b.send(jid, { ...o, ...(image ? {} : {}) });
  });

  // builder pesan khusus
  def("sendPaymentMessage", async (jid, d = {}, o = {}) => {
    const note = d.note ? { extendedTextMessage: { text: d.note } } : {};
    return rel(jid, build(jid, { requestPaymentMessage: { expiryTimestamp: d.expiry ?? 0, amount1000: d.amount ?? 0, currencyCodeIso4217: d.currency ?? "IDR", requestFrom: d.from ?? "0@s.whatsapp.net", noteMessage: note, background: d.background ?? { id: "DEFAULT", placeholderArgb: 4293980400 } } }, { quoted: o.quoted }));
  });
  def("sendOrderMessage", async (jid, o2 = {}, o = {}) => {
    let thumb = Buffer.isBuffer(o2.thumbnail) ? o2.thumbnail : null;
    if (!thumb && typeof o2.thumbnail === "string") { try { thumb = Buffer.from(await (await fetch(o2.thumbnail)).arrayBuffer()); } catch {} }
    const clean = id => (id ? (id.split(":")[0].includes("@") ? id.split(":")[0] : `${id.split(":")[0]}@s.whatsapp.net`) : null);
    return rel(jid, build(jid, { orderMessage: { orderId: o2.orderId ?? `ORDER${Date.now()}`, thumbnail: thumb, itemCount: o2.itemCount ?? 0, status: 2, surface: 1, message: o2.message, orderTitle: o2.orderTitle, sellerJid: clean(o2.sellerJid) ?? clean(uid()) ?? jid, token: o2.token ?? "TOKEN", totalAmount1000: o2.totalAmount1000 ?? 0, totalCurrencyCode: o2.totalCurrencyCode ?? "IDR", messageVersion: 2 } }, { quoted: o.quoted }));
  });
  def("sendEventMessage", async (jid, e = {}, o = {}) => {
    const t = (v, d) => (typeof v === "string" ? parseInt(v) : v ?? d);
    return rel(jid, build(jid, { messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2, messageSecret: crypto.randomBytes(32) }, eventMessage: { isCanceled: e.isCanceled ?? false, name: e.name, description: e.description, location: e.location ?? { degreesLatitude: 0, degreesLongitude: 0, name: "Location" }, joinLink: e.joinLink ?? "", startTime: t(e.startTime, Date.now()), endTime: t(e.endTime, Date.now() + 36e5), extraGuestsAllowed: e.extraGuestsAllowed !== false, ...(e.hasReminder ? { hasReminder: true, reminderOffsetSec: e.reminderOffsetSec ?? 3600 } : {}), ...(e.isScheduleCall !== undefined ? { isScheduleCall: e.isScheduleCall } : {}) } }, { quoted: o.quoted }));
  });
  def("sendPollResultMessage", async (jid, p = {}) => rel(jid, build(jid, { pollResultSnapshotMessage: { name: p.name, pollVotes: (p.pollVotes ?? []).map(v => ({ optionName: v.optionName, optionVoteCount: String(v.optionVoteCount ?? 0) })), contextInfo: { isForwarded: true, forwardingScore: 1, forwardedNewsletterMessageInfo: { newsletterName: p.newsletter?.newsletterName ?? "Newsletter", newsletterJid: p.newsletter?.newsletterJid ?? "120363399602691477@newsletter", serverMessageId: 1000, contentType: 1 } } } })));
  def("sendInteractiveMessage", (jid, d = {}, o = {}) => {
    const b = new Button(S);
    b.setBody(d.body?.text ?? d.title ?? "");
    if (d.footer) b.setFooter(typeof d.footer === "string" ? d.footer : d.footer.text);
    if (typeof d.header === "string") b.setTitle(d.header); else if (d.header?.title) b.setTitle(d.header.title);
    if (d.image) b.setImage(d.image); else if (d.video) b.setVideo(d.video); else if (d.document) b.setDocument(d.document);
    for (const x of d.buttons ?? d.nativeFlowMessage?.buttons ?? []) b.addButton(x.name, JSON.parse(x.buttonParamsJson ?? "{}"));
    return b.send(jid, o);
  });
  def("sendCarouselMessage", async (jid, d = {}, o = {}) => {
    const { Carousel } = await import("@/client/msg-builder.js");
    const c = new Carousel(S);
    if (d.caption) c.setBody?.(d.caption);
    if (d.footer) c.setFooter?.(d.footer);
    for (const card of d.cards ?? []) c.addCard(card);
    return c.send(jid, o);
  });
  return S;
}

/* ───────────────── Button: alias gaya acuan + parameter pesan ───────────────── */
const B = Button.prototype;
const setParam = (b, k, v) => b.setParams({ ...(b._params ?? {}), [k]: v });
B.setLimitedTimeOffer = function (exp) {
  // terima detik atau milidetik; yang dikirim detik
  const sec = Math.floor(exp > 1e11 ? exp / 1000 : exp);
  return setParam(this, "limited_time_offer", { ...(this._params?.limited_time_offer ?? {}), expiration_time: sec });
};
B.setBottomSheet = function (o = {}) { return setParam(this, "bottom_sheet", o); };
B.setTapTargetConfiguration = function (o = {}) { return setParam(this, "tap_target_configuration", o); };
B.reply = B.reply ?? function (t, id) { return this.addReply(t, id); };
B.url = B.url ?? function (t, u, m) { return this.addUrl(t, u, false, m ? { merchant_url: m } : {}); };
B.call = B.call ?? function (t, p) { return this.addCall(t, "", { phone_number: p }); };
B.copy = B.copy ?? function (t, c) { return this.addCopy(t, c); };
B.openWebview = B.openWebview ?? function (t, u, o) { return this.addOpenWebview(t, u, o); };
B.select = B.select ?? function (title, sections) { return this.addButton("single_select", { title, sections }); };
B.remind = B.remind ?? function (t, o) { return this.addReminder(t, "", o); };
B.sendLocation = B.sendLocation ?? function (t) { return this.addButton("send_location", { display_text: t }); };
B.reviewAndPay = B.reviewAndPay ?? function (t, o = {}) { return this.addButton("review_and_pay", { display_text: t, ...o }); };
B.reviewOrder = B.reviewOrder ?? function (t, o = {}) { return this.addButton("review_order", { display_text: t, ...o }); };
B.orderDetails = B.orderDetails ?? function (t, o = {}) { return this.addButton("order_details", { display_text: t, ...o }); };
B.paymentStatus = B.paymentStatus ?? function (t, o = {}) { return this.addButton("payment_status", { display_text: t, ...o }); };
B.transactionDetails = B.transactionDetails ?? function (t, o = {}) { return this.addButton("transaction_details", { display_text: t, ...o }); };
B.flow = B.flow ?? function (t, id, o = {}) { return this.addButton("flow", { display_text: t, flow_id: id, flow_token: o.token ?? crypto.randomUUID(), ...o }); };
