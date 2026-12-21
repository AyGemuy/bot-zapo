import crypto from "node:crypto";

import * as wa from "@/client/wa/index.js";
import { relayRich } from "@/client/wa/rich-relay.js";
import { autobind } from "@/helper/autobind.js";
/** a2ui: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class A2uiService {
  constructor() {
    autobind(this, ["bizNode", "sendA2UIWidget"]);
  }

  bizNode(message) {
    const content = wa.unwrap(message, {
      skip: ["botForwardedMessage", "groupMentionedMessage"],
      max: 5
    });

    if (!content) {
      return { tag: "biz", attrs: {} };
    }

    if (content.listMessage) {
      const isProductList =
        content.listMessage.listType === 2 || content.listMessage.listType === "PRODUCT_LIST";
      return {
        tag: "biz",
        attrs: {},
        content: [
          {
            tag: "list",
            attrs: {
              v: "2",
              type: isProductList ? "product_list" : "single_select"
            }
          }
        ]
      };
    }

    if (content.buttonsMessage) {
      return {
        tag: "biz",
        attrs: {},
        content: [
          {
            tag: "buttons",
            attrs: {}
          }
        ]
      };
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
        nativeFlowAttrs = {
          v: "2",
          name: firstButtonName
        };
      } else {
        nativeFlowAttrs = {
          v: "9",
          name: "mixed"
        };
      }

      return {
        tag: "biz",
        attrs: {},
        content: [
          {
            tag: "interactive",
            attrs: {
              type: "native_flow",
              v: "1"
            },
            content: [
              {
                tag: "native_flow",
                attrs: nativeFlowAttrs
              }
            ]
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
    const nativeFlowMessage = buttons?.length
      ? {
          buttons: buttons.map(b => ({
            name: b.name ?? "cta_url",
            buttonParamsJson: typeof b.params === "string" ? b.params : JSON.stringify(b.params ?? {})
          })),
          messageParamsJson: "{}",
          messageVersion: 1
        }
      : {
          messageParamsJson: ""
        };
    const headerMediaData = header?.image
      ? {
          image: header.image
        }
      : header?.video
        ? {
            video: header.video
          }
        : header?.document
          ? {
              document: header.document
            }
          : null;
    const headerBlock = {
      ...(header?.title !== undefined
        ? {
            title: header.title
          }
        : {}),
      ...(header?.subtitle !== undefined
        ? {
            subtitle: header.subtitle
          }
        : {}),
      hasMediaAttachment: !!headerMediaData,
      ...(headerMediaData
        ? await wa
            .prepMedia(headerMediaData, {
              upload: client.waUploadToServer
            })
            .catch(e => {
              if (String(e).includes("Invalid media type")) return headerMediaData;
              throw e;
            })
        : {})
    };
    const interactiveMessage = singleScreen
      ? {
          nativeFlowMessage,
          bloksWidget: a2ui.build({
            type,
            wrapped
          }),
          ...(expiration || Object.keys(contextInfo).length
            ? {
                contextInfo: {
                  ...(expiration
                    ? {
                        expiration
                      }
                    : {}),
                  ...contextInfo
                }
              }
            : {})
        }
      : {
          header: headerBlock,
          body: {
            text: bodyText
          },
          ...(footer
            ? {
                footer: {
                  text: footer
                }
              }
            : {}),
          nativeFlowMessage,
          bloksWidget: a2ui.build({
            type,
            wrapped
          }),
          ...(expiration || Object.keys(contextInfo).length
            ? {
                contextInfo: {
                  ...(expiration
                    ? {
                        expiration
                      }
                    : {}),
                  ...contextInfo
                }
              }
            : {})
        };
    const msg = wa.buildMsg(
      jid,
      {
        messageContextInfo: {
          messageSecret: crypto.randomBytes(32)
        },
        interactiveMessage
      },
      {
        quoted
      }
    );
    await relayRich(client, msg.key.remoteJid, msg, { additionalNodes: [this.bizNode(msg.message)] });
    return msg;
  }
}
const a2uiService = new A2uiService();
const bizNode = a2uiService.bizNode;
const sendA2UIWidget = a2uiService.sendA2UIWidget;
class A2UI {
  constructor({
    catalogId = "https://a2ui.org/specification/v0_9/catalogs/basic/catalog.json",
    version = "v0.9"
  } = {}) {
    this._version = version;
    this._catalogId = catalogId;
    this._components = new Map();
    this._counter = 0;
    this._rootChildren = [];
  }
  _nextId(prefix) {
    return `${prefix}_${(this._counter++).toString(36)}`;
  }
  _reg(id, component, extra = {}) {
    id ??= this._nextId(component.toLowerCase());
    if (id === "root")
      throw new Error(`Component id "root" is reserved for the implicit root wrapper`);
    if (this._components.has(id)) throw new Error(`Component id "${id}" already used`);
    this._components.set(id, {
      id,
      component,
      ...extra
    });
    return id;
  }
  text(text, { id, variant = "body" } = {}) {
    return this._reg(id, "Text", {
      text,
      variant
    });
  }
  image(url, { id, variant, fit = "cover" } = {}) {
    return this._reg(id, "Image", {
      url,
      ...(variant
        ? {
            variant
          }
        : {}),
      fit
    });
  }
  video(url, { id } = {}) {
    return this._reg(id, "Video", {
      url
    });
  }
  checkbox(label, { id, value = false } = {}) {
    return this._reg(id, "CheckBox", {
      label,
      value
    });
  }
  textField(label, { id, variant = "text" } = {}) {
    return this._reg(id, "TextField", {
      label,
      variant
    });
  }
  button(childId, { id, variant = "primary", action } = {}) {
    if (!childId)
      throw new TypeError(
        "button(childId) requires the id of a child component (e.g. from .text())"
      );
    return this._reg(id, "Button", {
      child: childId,
      variant,
      ...(action
        ? {
            action
          }
        : {})
    });
  }
  card(childId, { id } = {}) {
    return this._reg(id, "Card", {
      child: childId
    });
  }
  modal(triggerId, contentId, { id } = {}) {
    if (!triggerId)
      throw new TypeError("modal(triggerId, contentId) requires the id of the trigger component");
    if (!contentId)
      throw new TypeError("modal(triggerId, contentId) requires the id of the content component");
    return this._reg(id, "Modal", {
      trigger: triggerId,
      content: contentId
    });
  }
  raw(component, props = {}, { id } = {}) {
    if (typeof component !== "string" || !component)
      throw new TypeError("raw(component, props) requires a non-empty component type string");
    return this._reg(id, component, props);
  }
  column(children = [], { id } = {}) {
    if (!children.length) throw new TypeError("column(children) requires at least one child id");
    return this._reg(id, "Column", {
      children
    });
  }
  row(children = [], { id } = {}) {
    if (!children.length) throw new TypeError("row(children) requires at least one child id");
    return this._reg(id, "Row", {
      children
    });
  }
  divider({ id } = {}) {
    return this._reg(id, "Divider", {});
  }
  choicePicker(
    label,
    options,
    { id, variant = "mutuallyExclusive", value, displayStyle = "checkbox", filterable = false } = {}
  ) {
    if (!Array.isArray(options) || !options.length) {
      throw new TypeError(
        "choicePicker(label, options) requires a non-empty options array of {label, value}"
      );
    }
    return this._reg(id, "ChoicePicker", {
      label,
      variant,
      ...(value !== undefined
        ? {
            value
          }
        : {}),
      options,
      displayStyle,
      filterable
    });
  }
  root(children) {
    if (!Array.isArray(children) || !children.length) {
      throw new TypeError("root(children) requires a non-empty array of top-level component ids");
    }
    this._rootChildren = children;
    return this;
  }
  listCard({ title, items, fallbackText, uuid = crypto.randomUUID() } = {}) {
    if (!title) throw new TypeError("listCard requires a title");
    if (!Array.isArray(items) || !items.length) {
      throw new TypeError("listCard requires a non-empty items array");
    }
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
  async send(client, jid, opts = {}) {
    return sendA2UIWidget(client, jid, {
      ...opts,
      a2ui: this
    });
  }
  _validateRefs(components) {
    const validIds = new Set(components.map(c => c.id));
    for (const c of components) {
      for (const key of ["child", "trigger", "content"]) {
        if (c[key] !== undefined && !validIds.has(c[key])) {
          throw new Error(
            `A2UI: component "${c.id}" (${c.component}) references unknown id "${c[key]}" via "${key}"`
          );
        }
      }
      if (Array.isArray(c.children)) {
        for (const childId of c.children) {
          if (!validIds.has(childId)) {
            throw new Error(
              `A2UI: component "${c.id}" (${c.component}) references unknown id "${childId}" in "children"`
            );
          }
        }
      }
    }
  }
  build({ uuid = crypto.randomUUID(), surfaceId, type = "im_a2ui", wrapped = true } = {}) {
    if (this._listCardPayload) return this._listCardPayload;
    if (!this._rootChildren.length) throw new Error("Call root([...ids]) before build()");
    const root = {
      id: "root",
      component: "Column",
      children: this._rootChildren
    };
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
      : {
          components
        };
    return {
      uuid,
      data: JSON.stringify(data),
      type
    };
  }
}
export { A2UI, sendA2UIWidget, bizNode };

export { a2uiService };
