import crypto from "node:crypto";

// Pembantu A2UI berbentuk fungsi (tanpa kelas), sepadan dengan lib/Builders/a2ui-fn.js:
// node → surface → payload bloks → kirim. Dipakai kalau pohon widget lebih nyaman ditulis
// sebagai objek biasa daripada rangkaian pemanggilan kelas A2UI.
import { A2UI, sendA2UIWidget } from "@/ui/a2ui.js";

const A2UI_DEFAULT_CATALOG = "https://a2ui.org/specification/v0_9/catalogs/basic/catalog.json";
const A2UI_DEFAULT_VERSION = "v0.9";

const node = (component, props) => ({ __a2ui: true, component, ...props });
const isNode = value => Boolean(value) && typeof value === "object" && value.__a2ui === true;
const asChildren = children =>
  Array.isArray(children) ? children : children === undefined ? [] : [children];

const a2uiText = (text, { id, variant = "body" } = {}) =>
  node("Text", { id, text: String(text ?? ""), variant });
const a2uiImage = (url, { id, variant, fit = "cover" } = {}) =>
  node("Image", { id, url, variant, fit });
const a2uiButton = (child, { id, variant = "primary", action } = {}) =>
  node("Button", { id, child, variant, action });
const a2uiColumn = (children, { id } = {}) =>
  node("Column", { id, children: asChildren(children) });
const a2uiRow = (children, { id } = {}) => node("Row", { id, children: asChildren(children) });
const a2uiCard = (child, { id } = {}) =>
  node("Card", { id, child: Array.isArray(child) ? a2uiColumn(child) : child });
const a2uiDivider = ({ id } = {}) => node("Divider", { id });
const a2uiSpacer = ({ id, height = 16 } = {}) => node("Spacer", { id, height });

const a2uiSurface = (
  children,
  { id, surfaceId, catalogId = A2UI_DEFAULT_CATALOG, version = A2UI_DEFAULT_VERSION } = {}
) => ({
  __a2ui: true,
  component: "Surface",
  id,
  surfaceId,
  catalogId,
  version,
  children: asChildren(children)
});

/** Daftarkan satu node deklaratif ke instance A2UI; anak bersarang (node) didaftarkan lebih dulu. */
function register(builder, spec) {
  if (!isNode(spec))
    throw new TypeError(
      `bloksWidget: expected an a2ui node, got ${spec === null ? "null" : typeof spec}`
    );
  const { __a2ui, component, id, ...props } = spec;
  if (component === "Surface") throw new TypeError("bloksWidget: a Surface cannot be nested inside another node");
  const ref = v => (isNode(v) ? register(builder, v) : v);
  for (const key of ["child", "trigger", "content"]) if (props[key] !== undefined) props[key] = ref(props[key]);
  if (props.children !== undefined) props.children = asChildren(props.children).map(ref);
  if (Array.isArray(props.tabs)) props.tabs = props.tabs.map(t => ({ ...t, child: ref(t.child) }));
  return builder.raw(component, Object.fromEntries(Object.entries(props).filter(([, v]) => v !== undefined)), { id });
}

// komponen lain; nilai bawaan sama dengan metode di kelas A2UI
const a2uiVideo = (url, { id } = {}) => node("Video", { id, url });
const a2uiIcon = (name, { id } = {}) => node("Icon", { id, name });
const a2uiCheckbox = (label, { id, value = false } = {}) => node("CheckBox", { id, label, value });
const a2uiSwitch = (label, { id, value = false } = {}) => node("Switch", { id, label, value });
const a2uiTextField = (label, { id, variant = "text", value } = {}) => node("TextField", { id, label, variant, value });
const a2uiDateTime = (label, { id, value, enableDate = true, enableTime = false } = {}) =>
  node("DateTimeInput", { id, label, value, enableDate, enableTime });
const a2uiSlider = ({ id, value = 0, min = 0, max = 100, step = 1, label } = {}) =>
  node("Slider", { id, value, min, max, step, label });
const a2uiProgressBar = (value, { id, min = 0, max = 100, variant = "linear" } = {}) =>
  node("ProgressBar", { id, value, min, max, variant });
const a2uiAvatar = (url, { id, variant = "circle", size = 40 } = {}) => node("Avatar", { id, url, variant, size });
const a2uiBadge = (child, { id, label } = {}) => node("Badge", { id, child, label });
const a2uiModal = (trigger, content, { id } = {}) => node("Modal", { id, trigger, content });
const a2uiList = (children, { id } = {}) => node("List", { id, children: asChildren(children) });
const a2uiTabs = (children, { id, activeTab = 0 } = {}) => node("Tabs", { id, children: asChildren(children), activeTab });
const a2uiChoicePicker = (label, options, { id, variant = "mutuallyExclusive", value, displayStyle = "checkbox", filterable = false } = {}) =>
  node("ChoicePicker", { id, label, options, variant, value, displayStyle, filterable });
const a2uiAudio = (url, { id, description } = {}) => node("AudioPlayer", { id, url, description });

/** Surface (atau node/array) → payload `interactiveMessage.bloksWidget`, tanpa mengirim. */
function bloksWidget(tree, { type = "im_a2ui", wrapped = true, uuid, surfaceId } = {}) {
  const surface = isNode(tree) && tree.component === "Surface" ? tree : a2uiSurface(tree);
  const builder = new A2UI({ catalogId: surface.catalogId, version: surface.version });
  const rootIds = surface.children.map(child => register(builder, child));
  if (!rootIds.length) throw new TypeError("bloksWidget: the surface has no children to render");
  builder.root(rootIds);
  return builder.build({
    type,
    wrapped,
    ...(uuid ? { uuid } : {}),
    ...((surfaceId ?? surface.surfaceId) ? { surfaceId: surfaceId ?? surface.surfaceId } : {})
  });
}

/** Instance A2UI siap pakai dari pohon deklaratif. */
function a2uiBuilder(tree) {
  const surface = isNode(tree) && tree.component === "Surface" ? tree : a2uiSurface(tree);
  const builder = new A2UI({ catalogId: surface.catalogId, version: surface.version });
  const rootIds = surface.children.map(child => register(builder, child));
  if (!rootIds.length) throw new TypeError("a2ui: the surface has no children to render");
  builder.root(rootIds);
  return builder;
}

/** Payload dari node, atau dari daftar komponen datar ({ id, component, … }) yang ditulis sendiri. */
function a2uiWidget(components, options = {}) {
  const list = asChildren(components);
  if (list.some(isNode) || !list.length) return bloksWidget(components, options);
  const { uuid = crypto.randomUUID(), type = "im_a2ui", wrapped = true, surfaceId, catalogId = A2UI_DEFAULT_CATALOG, version = A2UI_DEFAULT_VERSION } = options;
  const ids = new Set();
  for (const c of list) {
    if (!c?.id || !c?.component) throw new TypeError('a2uiWidget: every component needs an "id" and a "component"');
    if (ids.has(c.id)) throw new TypeError(`a2uiWidget: duplicate component id "${c.id}"`);
    ids.add(c.id);
  }
  const all = ids.has("root") ? list : [{ id: "root", component: "Column", children: [...ids] }, ...list];
  const data = wrapped
    ? { version, createSurface: { surfaceId: surfaceId ?? `starcore-widget=${uuid}`, catalogId, components: all } }
    : { components: all };
  return { uuid, data: JSON.stringify(data), type };
}

/** Satu tab layar tertanam, dan kumpulan tab (tepat satu terpilih). */
const embeddedTab = (label, tree, { id, selected = false, ...rest } = {}) => ({
  id: id ?? String(label).toLowerCase().replace(/\W+/g, "-"),
  label: String(label),
  selected,
  widget: bloksWidget(tree, rest)
});
function embeddedTabbedContent(tabs, { screenId = "MAIN", title } = {}) {
  const list = asChildren(tabs);
  if (!list.length) throw new TypeError("embeddedTabbedContent: at least one tab is required");
  const chosen = Math.max(0, list.findIndex(t => t.selected));
  return { screenId, ...(title ? { title } : {}), tabs: list.map((t, i) => ({ ...t, selected: i === chosen })) };
}

/** Surface untuk layar penuh (bukan kartu sebaris). */
const embeddedScreen = (tree, { title, screenId = "MAIN", ...rest } = {}) => ({
  screenId,
  ...(title ? { title } : {}),
  widget: bloksWidget(tree, rest)
});

/** Bagian berjudul di dalam widget: kolom teks judul + anak-anaknya. */
const bloksSection = (title, children, { id } = {}) =>
  a2uiCard(a2uiColumn([a2uiText(title, { variant: "title" }), ...asChildren(children)]), { id });

/** Kirim surface deklaratif dalam satu panggilan. */
async function sendA2UI(sock, jid, tree, options = {}) {
  if (typeof sock?.relayMessage !== "function")
    throw new TypeError("sendA2UI: a connected socket is required");
  const builder = a2uiBuilder(tree);
  return sendA2UIWidget(sock, jid, { ...options, a2ui: builder });
}

/** Baca kembali payload bloks (untuk debug/uji): { type, version, components }. */
function decodeBloksWidget(widget) {
  if (!widget?.data) throw new TypeError("decodeBloksWidget: payload has no data");
  let json;
  try {
    json = JSON.parse(widget.data);
  } catch {
    json = JSON.parse(Buffer.from(widget.data, "base64").toString("utf8"));
  }
  const surface = json.createSurface ?? json;
  return {
    type: widget.type ?? "im_a2ui",
    version: json.version,
    catalogId: surface.catalogId,
    surfaceId: surface.surfaceId,
    components: surface.components ?? [],
    byId: Object.fromEntries((surface.components ?? []).map(c => [c.id, c])),
    text: (surface.components ?? []).filter(c => c.component === "Text").map(c => c.text)
  };
}

/** Kirim payload bloks yang sudah jadi (mis. hasil decode dari pesan lain). */
async function sendBloksWidget(sock, jid, widget, { body, footer, header, quoted, ...rest } = {}) {
  if (!widget?.data) throw new TypeError("sendBloksWidget: payload has no data");
  const builder = new A2UI();
  builder._listCardPayload = widget;
  return sendA2UIWidget(sock, jid, {
    ...rest,
    a2ui: builder,
    bodyText: body ?? "",
    footer: footer ?? "",
    header,
    quoted
  });
}

export {
  A2UI_DEFAULT_CATALOG,
  A2UI_DEFAULT_VERSION,
  node,
  isNode,
  asChildren,
  a2uiText,
  a2uiImage,
  a2uiButton,
  a2uiColumn,
  a2uiRow,
  a2uiCard,
  a2uiDivider,
  a2uiSpacer,
  a2uiSurface,
  a2uiWidget,
  a2uiVideo,
  a2uiIcon,
  a2uiCheckbox,
  a2uiSwitch,
  a2uiTextField,
  a2uiDateTime,
  a2uiSlider,
  a2uiProgressBar,
  a2uiAvatar,
  a2uiBadge,
  a2uiModal,
  a2uiList,
  a2uiTabs,
  a2uiChoicePicker,
  a2uiAudio,
  embeddedTab,
  embeddedTabbedContent,

  a2uiBuilder,
  bloksWidget,
  bloksSection,
  embeddedScreen,
  sendA2UI,
  decodeBloksWidget,
  sendBloksWidget
};
