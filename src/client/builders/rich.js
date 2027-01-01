// Lapisan satu baris untuk rich card (sepadan lib/Builders/Rich.js):
// createRich(client, input) → AIRich yang sudah terisi, plus buildRich/sendRich dan alias jap*.
// Kunci yang tidak dikenal ditolak dengan saran nama terdekat, bukan dibuang diam-diam.
import { AIRich } from "@/client/msg-builder.js";
import { best } from "@/helper/similarity.js";

const isPlainObject = value => value != null && typeof value === "object" && !Array.isArray(value);
const toArray = value => (value == null ? [] : Array.isArray(value) ? value : [value]);

/** Semua kunci yang dimengerti lapisan satu baris ini. */
const ONE_LINER_KEYS = new Set([
  "title",
  "subtitle",
  "footer",
  "contextInfo",
  "payload",
  "markdown",
  "md",
  "heading",
  "text",
  "body",
  "code",
  "table",
  "links",
  "sources",
  "image",
  "inlineImage",
  "video",
  "profile",
  "checklist",
  "keyValue",
  "keyValues",
  "progress",
  "tip",
  "metadata",
  "divider",
  "spacer",
  "actions",
  "footerActions",
  "suggestions",
  "suggested",
  "primitives",
  "viewModels",
  "latex",
  "task",
  "tasks",
  "widget",
  "widgets",
  "progressStatus",
  "thinking",
  "thinkingStatus",
  "quotaUpsell",
  "bloks",
  "reels",
  "post",
  "posts",
  "product",
  "products",
  "socialEntity",
  "social",
  "inlineVideo",
  "contentItems",
  "generating",
  "allowUnknown"
]);

/** Saran nama kunci terdekat (memakai skor kemiripan yang sama dengan .dym). */
function nearestKey(key) {
  const [hit] = best(key, ONE_LINER_KEYS, { min: 0.6, limit: 1 });
  return hit?.target ?? null;
}

/** Terapkan input satu baris ke instance AIRich. */
function applyOneLiner(rich, input = {}) {
  if (typeof input === "string") return rich.addMarkdown(input);
  if (!isPlainObject(input))
    throw new TypeError("Rich(client, input) expects a markdown string or a plain object");

  const {
    title,
    subtitle,
    footer,
    contextInfo,
    payload,
    markdown,
    md,
    heading,
    text,
    body,
    code,
    table,
    links,
    sources,
    image,
    inlineImage,
    video,
    profile,
    checklist,
    keyValue,
    keyValues,
    progress,
    tip,
    metadata,
    divider,
    spacer,
    actions,
    footerActions,
    suggestions,
    suggested,
    primitives,
    viewModels,
    latex,
    task,
    tasks,
    widget,
    widgets,
    progressStatus,
    thinking,
    thinkingStatus,
    quotaUpsell,
    bloks,
    reels,
    post,
    posts,
    product,
    products,
    socialEntity,
    social,
    inlineVideo,
    contentItems,
    generating,
    allowUnknown = false
  } = input;

  if (title) rich.setTitle(String(title));
  if (subtitle) rich.setSubtitle(String(subtitle));
  if (footer) rich.setFooter(String(footer));
  if (contextInfo && isPlainObject(contextInfo)) rich.setContextInfo(contextInfo);
  if (payload && isPlainObject(payload)) rich.addPayload(payload);

  for (const item of toArray(markdown ?? md)) if (typeof item === "string") rich.addMarkdown(item);
  for (const item of toArray(heading)) if (item != null) rich.addHeading(String(item));
  for (const item of toArray(text ?? body)) if (item != null) rich.addText(String(item));
  for (const item of toArray(code)) {
    // AIRich bot memakai urutan (language, code)
    if (typeof item === "string") rich.addCode("text", item);
    else if (isPlainObject(item))
      rich.addCode(
        String(item.language ?? item.lang ?? "text"),
        String(item.content ?? item.code ?? "")
      );
  }
  for (const item of toArray(table)) {
    // AIRich bot menerima matriks baris; objek { header, rows } dirapikan dulu
    if (Array.isArray(item)) rich.addTable(item);
    else if (isPlainObject(item)) {
      const rows = toArray(item.rows).map(r => (Array.isArray(r) ? r : Object.values(r ?? {})));
      const header = item.header ?? item.columns ?? item.head;
      rich.addTable(Array.isArray(header) ? [header, ...rows] : rows, item.options ?? {});
    }
  }
  const linkItems = [...toArray(links), ...toArray(sources)].flatMap(item =>
    Array.isArray(item) ? item : [item]
  );
  if (linkItems.length) rich.addSource(linkItems.map(String));
  for (const item of toArray(image ?? inlineImage)) if (item) rich.addImage(String(item));
  for (const item of toArray(video)) if (item) rich.addVideo(String(item));
  for (const item of toArray(profile)) if (isPlainObject(item)) rich.addProfileCard(item);
  if (checklist != null) rich.addChecklist(toArray(checklist));
  if (keyValue != null || keyValues != null) rich.addKeyValue(keyValue ?? keyValues);
  for (const item of toArray(progress)) {
    if (isPlainObject(item))
      rich.addProgressBar(
        item.label ?? item.title ?? "Progress",
        Number(item.value ?? 0),
        item.max ?? item.total ?? 100,
        item.options ?? item
      );
  }
  for (const item of toArray(tip)) if (item != null) rich.addTip(String(item));
  for (const item of toArray(metadata)) if (item != null) rich.addMetadata(String(item));
  if (divider) rich.addDivider();
  if (spacer) rich.addSpacer(typeof spacer === "number" ? spacer : undefined);
  const actionItems = footerActions ?? actions;
  if (actionItems != null) rich.addFooterAction(actionItems);
  const suggestionItems = toArray(suggestions ?? suggested)
    .map(item =>
      typeof item === "string" ? item : (item?.text ?? item?.prompt ?? item?.prompt_text)
    )
    .filter(item => typeof item === "string" && item);
  if (suggestionItems.length) rich.addSuggest(suggestionItems);
  for (const item of toArray(primitives)) {
    if (typeof item === "string") rich.addText(item);
    else if (isPlainObject(item))
      rich.addRawPrimitive(
        item.typename ?? item.__typename,
        item.props ?? item,
        item.options ?? {}
      );
  }
  for (const item of toArray(viewModels)) {
    if (isPlainObject(item))
      rich.addViewModel(
        item.typename ?? item.__typename,
        item.primitives ?? item.primitive ?? [],
        item.options ?? {}
      );
  }
  for (const item of toArray(latex)) if (item != null) rich.addLatex(String(item));
  for (const item of toArray(task ?? tasks))
    rich.addTask(typeof item === "string" ? { title: item } : item);
  for (const item of toArray(widget ?? widgets)) {
    if (isPlainObject(item))
      rich.addWidget(
        item.data ?? item,
        item.options ?? (item.layout ? { layout: item.layout } : {})
      );
  }
  for (const item of toArray(progressStatus)) {
    if (typeof item === "string") rich.addProgressStatus(item);
    else if (isPlainObject(item))
      rich.addProgressStatus(String(item.title ?? item.text ?? ""), item.options ?? item);
  }
  for (const item of toArray(thinking ?? thinkingStatus)) {
    if (typeof item === "string") rich.addThinkingStatus(item);
    else if (isPlainObject(item))
      rich.addThinkingStatus(String(item.title ?? item.text ?? ""), item.options ?? item);
  }
  for (const item of toArray(quotaUpsell)) if (isPlainObject(item)) rich.addQuotaUpsell(item);
  for (const item of toArray(bloks)) if (isPlainObject(item)) rich.addBloks(item);
  if (reels != null) rich.addReels(toArray(reels));
  for (const item of toArray(post ?? posts))
    if (isPlainObject(item)) rich.addPost(item, item.options ?? {});
  for (const item of toArray(product ?? products))
    if (isPlainObject(item)) rich.addProduct(item, item.options ?? {});
  for (const item of toArray(socialEntity ?? social))
    if (isPlainObject(item)) rich.addSocialEntity(item);
  if (inlineVideo) rich.addInlineVideo(isPlainObject(inlineVideo) ? inlineVideo : {});
  if (contentItems != null) rich.addContentItems(toArray(contentItems));
  if (generating) rich.addGenerating(isPlainObject(generating) ? generating : undefined);

  if (!allowUnknown) {
    const unknown = Object.keys(input).filter(key => !ONE_LINER_KEYS.has(key));
    if (unknown.length) {
      const hints = unknown.map(key => {
        const near = nearestKey(key);
        return near ? `'${key}' (did you mean '${near}'?)` : `'${key}'`;
      });
      throw new TypeError(
        `Rich one-liner received unknown key(s): ${hints.join(", ")}. Pass { allowUnknown: true } to ignore extra fields.`
      );
    }
  }

  return rich;
}

/** Rich card dalam satu panggilan: `jap(sock, { title, markdown })`. */
function createRich(client, input = {}) {
  return applyOneLiner(new AIRich(client), input);
}

const createJapRich = createRich;
const japRich = createRich;
const jap = createRich;
const Rich = createRich;

/** Bangun isi pesan rich tanpa mengirim. */
async function buildRich(client, input = {}, options = {}) {
  return createRich(client, input).build(options);
}
const buildJapRich = buildRich;

/** Kirim rich card satu baris; menolak input yang tidak menghasilkan isi apa pun. */
async function sendRich(client, jid, input = {}, options = {}) {
  const rich = createRich(client, input);
  if (!rich._sections?.length && !rich._submessages?.length)
    throw new TypeError(
      "Rich one-liner produced no content to send — pass at least one of: markdown, text, table, latex, code, image, actions, …"
    );
  return rich.send(jid, options);
}
const sendJapRich = sendRich;

export {
  ONE_LINER_KEYS,
  applyOneLiner,
  createRich,
  createJapRich,
  japRich,
  jap,
  Rich,
  buildRich,
  buildJapRich,
  sendRich,
  sendJapRich
};
