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

/** Daftarkan satu node deklaratif ke instance A2UI; mengembalikan id komponen. */
function register(builder, spec) {
  if (!isNode(spec))
    throw new TypeError(
      `bloksWidget: expected an a2ui node, got ${spec === null ? "null" : typeof spec}`
    );
  const { component, id } = spec;
  switch (component) {
    case "Text":
      return builder.text(spec.text, { id, variant: spec.variant });
    case "Image":
      return builder.image(spec.url, { id, variant: spec.variant, fit: spec.fit });
    case "Button":
      return builder.button(register(builder, spec.child), {
        id,
        variant: spec.variant,
        action: spec.action
      });
    case "Card":
      return builder.card(register(builder, spec.child), { id });
    case "Column":
      return builder.column(
        spec.children.map(child => register(builder, child)),
        { id }
      );
    case "Row":
      return builder.row(
        spec.children.map(child => register(builder, child)),
        { id }
      );
    case "Divider":
      return builder.divider({ id });
    case "Spacer":
      return builder.spacer({ id, height: spec.height });
    case "Video":
      return builder.video(spec.url, { id });
    case "CheckBox":
      return builder.checkbox(spec.label, { id, value: spec.value });
    case "TextField":
      return builder.textField(spec.label, { id, variant: spec.variant });
    case "ProgressBar":
      return builder.progressBar(spec.value, {
        id,
        min: spec.min,
        max: spec.max,
        variant: spec.variant
      });
    case "Avatar":
      return builder.avatar(spec.url, { id, variant: spec.variant, size: spec.size });
    case "Surface":
      throw new TypeError("bloksWidget: a Surface cannot be nested inside another node");
    default:
      // komponen lain (Slider, Switch, List, Tabs, ChoicePicker, Badge, …) lewat raw()
      return builder.raw(
        component,
        Object.fromEntries(
          Object.entries(spec).filter(([k]) => !["__a2ui", "component"].includes(k))
        ),
        { id }
      );
  }
}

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

/** Alias: payload widget dari array komponen. */
const a2uiWidget = (components, options = {}) => bloksWidget(components, options);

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
    components: surface.components ?? []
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
  a2uiBuilder,
  bloksWidget,
  bloksSection,
  embeddedScreen,
  sendA2UI,
  decodeBloksWidget,
  sendBloksWidget
};
