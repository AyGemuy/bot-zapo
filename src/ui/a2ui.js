import crypto from "node:crypto";

import * as wa from "@/client/wa/index.js";
import { relayRich } from "@/client/wa/rich-relay.js";
import { autobind } from "@/helper/autobind.js";
import { styleOutgoing } from "@/helper/utils/util.js";

// A2UI / Bloks widget (im_a2ui). Sepadan dengan lib/Builders/A2UI.js pada involvex/baileys:
// seluruh komponen katalog (Text, Image, Video, CheckBox, TextField, Button, Card, Modal, Column, Row,
// Divider, Slider, Switch, List, ProgressBar, Avatar, Badge, Spacer, Tabs, ChoicePicker, raw, listCard),
// validasi rujukan id (child/children/trigger/content), deteksi komponen yatim, serta build()/send().
// Semua id yang dirujuk harus terdaftar; kesalahan wiring ditolak di sini, bukan muncul sebagai widget kosong.

const DEFAULT_CATALOG = "https://a2ui.org/specification/v0_9/catalogs/basic/catalog.json";
const DEFAULT_VERSION = "v0.9";
const REF_KEYS = ["child", "trigger", "content"];

class A2UI {
  constructor({ catalogId = DEFAULT_CATALOG, version = DEFAULT_VERSION } = {}) {
    this._version = version;
    this._catalogId = catalogId;
    this._components = new Map();
    this._counter = 0;
    this._rootChildren = [];
    this._listCardPayload = undefined;
  }

  // id otomatis dilewati bila sudah dipakai, jadi id buatan pemanggil yang mirip ("text_0")
  // tidak lagi membuat bentrok saat komponen berikutnya didaftarkan
  _nextId(prefix) {
    let id;
    do {
      id = `${prefix}_${(this._counter++).toString(36)}`;
    } while (this._components.has(id) || id === "root");
    return id;
  }

  _reg(id, component, extra = {}) {
    id ??= this._nextId(String(component).toLowerCase());
    if (id === "root")
      throw new Error('Component id "root" is reserved for the implicit root wrapper');
    if (this._components.has(id)) throw new Error(`Component id "${id}" already used`);
    this._components.set(id, { id, component, ...extra });
    return id;
  }

  /* ── komponen dasar ── */
  text(text, { id, variant = "body" } = {}) {
    return this._reg(id, "Text", { text, variant });
  }
  image(url, { id, variant, fit = "cover" } = {}) {
    return this._reg(id, "Image", { url, ...(variant ? { variant } : {}), fit });
  }
  video(url, { id } = {}) {
    return this._reg(id, "Video", { url });
  }
  checkbox(label, { id, value = false } = {}) {
    return this._reg(id, "CheckBox", { label, value });
  }
  textField(label, { id, variant = "text", value } = {}) {
    return this._reg(id, "TextField", { label, variant, ...(value !== undefined ? { value } : {}) });
  }
  icon(name, { id } = {}) {
    return this._reg(id, "Icon", { name });
  }
  dateTimeInput(label, { id, value, enableDate = true, enableTime = false } = {}) {
    return this._reg(id, "DateTimeInput", { label, enableDate, enableTime, ...(value !== undefined ? { value } : {}) });
  }
  audioPlayer(url, { id, description } = {}) {
    if (!url) throw new TypeError("audioPlayer(url) requires an audio url");
    return this._reg(id, "AudioPlayer", { url, ...(description ? { description } : {}) });
  }
  /** Gaya teks pengantar & footer widget. */
  gaya(id) {
    this._gaya = String(id || "").toLowerCase() || undefined;
    return this;
  }
  button(childId, { id, variant = "primary", action } = {}) {
    if (!childId)
      throw new TypeError(
        "button(childId) requires the id of a child component (e.g. from .text())"
      );
    return this._reg(id, "Button", { child: childId, variant, ...(action ? { action } : {}) });
  }
  card(childId, { id } = {}) {
    if (!childId) throw new TypeError("card(childId) requires the id of a child component");
    return this._reg(id, "Card", { child: childId });
  }
  // trigger & content adalah id komponen saudara yang sudah terdaftar, bukan anak bersarang
  modal(triggerId, contentId, { id } = {}) {
    if (!triggerId)
      throw new TypeError("modal(triggerId, contentId) requires the id of the trigger component");
    if (!contentId)
      throw new TypeError("modal(triggerId, contentId) requires the id of the content component");
    return this._reg(id, "Modal", { trigger: triggerId, content: contentId });
  }
  // jalan keluar untuk komponen katalog lain (Divider, Slider, Switch, List, …)
  raw(component, props = {}, { id } = {}) {
    if (typeof component !== "string" || !component)
      throw new TypeError("raw(component, props) requires a non-empty component type string");
    return this._reg(id, component, props);
  }
  column(children = [], { id } = {}) {
    if (!children.length) throw new TypeError("column(children) requires at least one child id");
    return this._reg(id, "Column", { children });
  }
  row(children = [], { id } = {}) {
    if (!children.length) throw new TypeError("row(children) requires at least one child id");
    return this._reg(id, "Row", { children });
  }
  divider({ id } = {}) {
    return this._reg(id, "Divider", {});
  }

  /* ── komponen katalog gelombang kedua ── */
  slider({ id, value = 0, min = 0, max = 100, step = 1, label } = {}) {
    return this._reg(id, "Slider", {
      value,
      min,
      max,
      step,
      ...(label !== undefined ? { label } : {})
    });
  }
  switch(label, { id, value = false } = {}) {
    return this._reg(id, "Switch", { label, value });
  }
  list(children = [], { id } = {}) {
    if (!children.length) throw new TypeError("list(children) requires at least one child id");
    return this._reg(id, "List", { children });
  }
  progressBar(value, { id, min = 0, max = 100, variant = "linear" } = {}) {
    if (typeof value !== "number") throw new TypeError("progressBar(value) requires a number");
    return this._reg(id, "ProgressBar", { value, min, max, variant });
  }
  avatar(url, { id, variant = "circle", size = 40 } = {}) {
    if (!url) throw new TypeError("avatar(url) requires an image url");
    return this._reg(id, "Avatar", { url, variant, size });
  }
  badge(childId, { id, label } = {}) {
    if (!childId) throw new TypeError("badge(childId) requires the id of a child component");
    return this._reg(id, "Badge", { child: childId, ...(label !== undefined ? { label } : {}) });
  }
  spacer({ id, height = 16 } = {}) {
    return this._reg(id, "Spacer", { height });
  }
  tabs(children = [], { id, activeTab = 0 } = {}) {
    if (!children.length) throw new TypeError("tabs(children) requires at least one child id");
    return this._reg(id, "Tabs", { children, activeTab });
  }
  choicePicker(
    label,
    options,
    { id, variant = "mutuallyExclusive", value, displayStyle = "checkbox", filterable = false } = {}
  ) {
    if (!Array.isArray(options) || !options.length)
      throw new TypeError(
        "choicePicker(label, options) requires a non-empty options array of {label, value}"
      );
    return this._reg(id, "ChoicePicker", {
      label,
      variant,
      ...(value !== undefined ? { value } : {}),
      options,
      displayStyle,
      filterable
    });
  }

  root(children) {
    if (!Array.isArray(children) || !children.length)
      throw new TypeError("root(children) requires a non-empty array of top-level component ids");
    this._rootChildren = children;
    return this;
  }

  // kartu daftar produk: payload berbeda dari pohon komponen, jadi tidak boleh dicampur root()
  listCard({ title, items, fallbackText, uuid = crypto.randomUUID() } = {}) {
    if (!title) throw new TypeError("listCard requires a title");
    if (!Array.isArray(items) || !items.length)
      throw new TypeError("listCard requires a non-empty items array");
    if (this._rootChildren.length || this._components.size)
      throw new Error(
        "listCard() builds a standalone list_card payload and cannot be combined with component factories/root() -- use a separate A2UI instance"
      );
    this._listCardPayload = {
      uuid,
      data: JSON.stringify({
        type: "list_card",
        title,
        fallback_text: fallbackText ?? "",
        items: items.map(it => ({
          asset_id: it.assetId ?? crypto.randomUUID().replaceAll("-", "").slice(0, 17),
          asset_type: it.assetType ?? "PRODUCT_ITEM",
          title: it.title,
          trailing_label: it.price ?? it.trailingLabel ?? "",
          trailing_emphasis: it.emphasis ?? "strong"
        }))
      }),
      type: "im_a2ui",
      fallback: fallbackText ?? ""
    };
    return this;
  }

  /** Kirim langsung sebagai satu panggilan (setara builder lain yang punya .send()). */
  async send(client, jid, opts = {}) {
    return sendA2UIWidget(client, jid, { ...opts, a2ui: this });
  }

  /* ── introspeksi & validasi ── */
  has(id) {
    return this._components.has(id);
  }
  get(id) {
    const node = this._components.get(id);
    return node ? { ...node } : undefined;
  }
  ids() {
    return [...this._components.keys()];
  }
  count() {
    return this._components.size;
  }
  remove(id) {
    return this._components.delete(id);
  }
  clear() {
    this._components.clear();
    this._rootChildren = [];
    this._listCardPayload = undefined;
    return this;
  }
  setCatalogId(catalogId) {
    if (typeof catalogId !== "string" || !catalogId)
      throw new TypeError("setCatalogId(catalogId) requires a non-empty string");
    this._catalogId = catalogId;
    return this;
  }
  setVersion(version) {
    if (typeof version !== "string" || !version)
      throw new TypeError("setVersion(version) requires a non-empty string");
    this._version = version;
    return this;
  }
  /** Komponen yang terdaftar tapi tidak dirujuk siapa pun: tidak akan tampil. */
  findOrphans() {
    const referenced = new Set(this._rootChildren);
    for (const c of this._components.values()) {
      for (const key of REF_KEYS) if (c[key] !== undefined) referenced.add(c[key]);
      if (Array.isArray(c.children)) c.children.forEach(childId => referenced.add(childId));
    }
    return [...this._components.keys()].filter(id => !referenced.has(id));
  }
  /** Kumpulkan semua masalah wiring tanpa melempar pada yang pertama. */
  validate() {
    const problems = [];
    if (this._listCardPayload) return problems;
    if (!this._rootChildren.length) {
      problems.push("Call root([...ids]) before build()");
      return problems;
    }
    try {
      this._validateRefs([
        { id: "root", component: "Column", children: this._rootChildren },
        ...this._components.values()
      ]);
    } catch (error) {
      problems.push(error.message);
    }
    for (const id of this.findOrphans())
      problems.push(
        `A2UI: component "${id}" is registered but never referenced by root() or any parent -- it will not render`
      );
    return problems;
  }
  assertValid() {
    const [problem] = this.validate();
    if (problem) throw new Error(problem);
    return this;
  }
  _validateRefs(components) {
    const validIds = new Set(components.map(c => c.id));
    for (const c of components) {
      for (const key of REF_KEYS) {
        if (c[key] !== undefined && !validIds.has(c[key]))
          throw new Error(
            `A2UI: component "${c.id}" (${c.component}) references unknown id "${c[key]}" via "${key}"`
          );
      }
      if (Array.isArray(c.children)) {
        for (const childId of c.children) {
          if (!validIds.has(childId))
            throw new Error(
              `A2UI: component "${c.id}" (${c.component}) references unknown id "${childId}" in "children"`
            );
        }
      }
    }
  }

  build({
    uuid = crypto.randomUUID(),
    surfaceId,
    type = "im_a2ui",
    wrapped = true,
    validate = true
  } = {}) {
    if (this._listCardPayload) return { ...this._listCardPayload, type };
    if (!this._rootChildren.length) throw new Error("Call root([...ids]) before build()");
    if (validate) this.assertValid();
    const root = { id: "root", component: "Column", children: this._rootChildren };
    const components = [root, ...this._components.values()];
    this._validateRefs(components);
    const data = wrapped
      ? {
          version: this._version,
          createSurface: {
            surfaceId: surfaceId ?? `starcore-widget=${uuid}`,
            catalogId: this._catalogId,
            components
          }
        }
      : { components };
    return { uuid, data: JSON.stringify(data), type };
  }
}

class A2uiService {
  constructor() {
    autobind(this, ["bizNode", "sendA2UIWidget"]);
  }

  // Node <biz> yang menemani relay: bentuknya harus cocok dengan isi pesan yang benar-benar dikirim
  bizNode(message) {
    const content = wa.unwrap(message, {
      skip: ["botForwardedMessage", "groupMentionedMessage"],
      max: 5
    });

    if (!content) return { tag: "biz", attrs: {} };

    if (content.listMessage) {
      const isProductList =
        content.listMessage.listType === 2 || content.listMessage.listType === "PRODUCT_LIST";
      return {
        tag: "biz",
        attrs: {},
        content: [
          { tag: "list", attrs: { v: "2", type: isProductList ? "product_list" : "single_select" } }
        ]
      };
    }

    if (content.buttonsMessage)
      return { tag: "biz", attrs: {}, content: [{ tag: "buttons", attrs: {} }] };

    if (content.templateMessage) {
      return { tag: "biz", attrs: {}, content: [{ tag: "template", attrs: {} }] };
    }

    if (content.interactiveMessage) {
      const nativeFlow = content.interactiveMessage.nativeFlowMessage;
      const firstButtonName = nativeFlow?.buttons?.[0]?.name;
      const nativeFlowSpecials = [
        "mpm",
        "cta_catalog",
        "send_location",
        "call_permission_request",
        "wa_payment_transaction_details",
        "automated_greeting_message_view_catalog",
        "galaxy_message"
      ];

      let nativeFlowAttrs;
      if (firstButtonName === "review_and_pay" || firstButtonName === "payment_info") {
        nativeFlowAttrs = {
          v: "9",
          name: firstButtonName === "review_and_pay" ? "order_details" : firstButtonName
        };
      } else if (firstButtonName && nativeFlowSpecials.includes(firstButtonName)) {
        nativeFlowAttrs = { v: "2", name: firstButtonName };
      } else {
        nativeFlowAttrs = { v: "9", name: "mixed" };
      }

      // widget A2UI ikut di interactiveMessage; node biz tetap mengikuti native_flow yang dikirim
      return {
        tag: "biz",
        attrs: {},
        content: [
          {
            tag: "interactive",
            attrs: { type: "native_flow", v: "1" },
            content: [{ tag: "native_flow", attrs: nativeFlowAttrs }]
          }
        ]
      };
    }

    return { tag: "biz", attrs: {} };
  }

  async sendA2UIWidget(
    client,
    jid,
    {
      a2ui,
      bodyText = "",
      footer = "",
      buttons = [],
      contextInfo = {},
      expiration,
      quoted,
      type = "im_a2ui",
      wrapped = true,
      singleScreen = false,
      header
    } = {}
  ) {
    if (!client) throw new Error("Socket is required");
    if (!(a2ui instanceof A2UI)) throw new TypeError("a2ui must be an A2UI instance");

    const sty = t => (!t || a2ui._gaya === "polos" ? t : styleOutgoing(t, { gaya: a2ui._gaya }));

    const nativeFlowMessage = buttons?.length
      ? {
          buttons: buttons.map(b => ({
            name: b.name ?? "cta_url",
            buttonParamsJson:
              typeof b.params === "string" ? b.params : JSON.stringify(b.params ?? {})
          })),
          messageParamsJson: "{}",
          messageVersion: 1
        }
      : { messageParamsJson: "" };

    const headerMediaData = header?.image
      ? { image: header.image }
      : header?.video
        ? { video: header.video }
        : header?.document
          ? { document: header.document }
          : null;

    const headerBlock = {
      ...(header?.title !== undefined ? { title: header.title } : {}),
      ...(header?.subtitle !== undefined ? { subtitle: header.subtitle } : {}),
      hasMediaAttachment: !!headerMediaData,
      ...(headerMediaData
        ? await wa.prepMedia(headerMediaData, { upload: client.waUploadToServer }).catch(e => {
            if (String(e).includes("Invalid media type")) return headerMediaData;
            throw e;
          })
        : {})
    };

    const interactiveMessage = singleScreen
      ? {
          nativeFlowMessage,
          bloksWidget: a2ui.build({ type, wrapped }),
          ...(expiration || Object.keys(contextInfo).length
            ? { contextInfo: { ...(expiration ? { expiration } : {}), ...contextInfo } }
            : {})
        }
      : {
          header: headerBlock,
          body: { text: sty(bodyText) },
          ...(footer ? { footer: { text: footer } } : {}),
          nativeFlowMessage,
          bloksWidget: a2ui.build({ type, wrapped }),
          ...(expiration || Object.keys(contextInfo).length
            ? { contextInfo: { ...(expiration ? { expiration } : {}), ...contextInfo } }
            : {})
        };

    const msg = wa.buildMsg(
      jid,
      {
        messageContextInfo: { messageSecret: crypto.randomBytes(32) },
        interactiveMessage
      },
      { quoted }
    );
    await relayRich(client, msg.key.remoteJid, msg, {
      additionalNodes: [this.bizNode(msg.message)]
    });
    return msg;
  }
}

const a2uiService = new A2uiService();
const bizNode = a2uiService.bizNode;
const sendA2UIWidget = a2uiService.sendA2UIWidget;

export { A2UI, sendA2UIWidget, bizNode, a2uiService, DEFAULT_CATALOG, DEFAULT_VERSION };
