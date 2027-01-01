// Hub builder: satu pintu untuk semua pembangun pesan (paritas lib/Builders pada involvex/baileys).
// Yang sudah ada di bot tetap dipakai ulang; yang belum ditambahkan di sini dengan API yang sama,
// jadi kode plugin bisa memakai satu import saja.
import {
  AIRich,
  Button,
  ButtonV2,
  Carousel,
  Poll,
  richKit as RichLayout,
  Toolkit,
  MESSAGE_BUILDER_VERSION,
  relayRich,
  hasRichPayload,
  newMsgId
} from "@/client/msg-builder.js";
import { A2UI, sendA2UIWidget, bizNode } from "@/ui/a2ui.js";

import { BaseBuilder, BUILD_TAG, mintId, formatDuration, progressBar } from "./shared.js";
import { ButtonV3 } from "./ButtonV3.js";
import {
  createLiveMessage,
  progressRenderer,
  MIN_THROTTLE_MS,
  DEFAULT_THROTTLE_MS,
  DEFAULT_MAX_EDITS,
  MAX_CONSECUTIVE_ERRORS
} from "./LiveMessage.js";
import { createQuorum, renderQuorum, sendQuorum, QUORUM_VOTES, QUORUM_TERMINAL } from "./Quorum.js";
import {
  createDigest,
  restoreDigest,
  renderDigest,
  startDigest,
  DIGEST_WINDOWS,
  DEFAULT_MAX_EVENTS,
  DEFAULT_MAX_LINES
} from "./Digest.js";
import {
  createRich,
  createJapRich,
  japRich,
  jap,
  Rich,
  buildRich,
  buildJapRich,
  sendRich,
  sendJapRich,
  ONE_LINER_KEYS
} from "./rich.js";
import {
  AIRICH_COMPAT_MODES,
  renderAIRichSectionsAsText,
  buildPlainAIRichContent,
  resolveAIRichCompatMode
} from "./airich-plain.js";
import {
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
  sendBloksWidget,
  node as a2uiNode,
  isNode as isA2uiNode,
  A2UI_DEFAULT_CATALOG,
  A2UI_DEFAULT_VERSION
} from "./a2ui-fn.js";

/** Versi paritas dengan lib/Builders yang jadi acuan. */
const BUILDER_PARITY = "4.11";

/** Daftar builder yang tersedia beserta ketersediaannya (untuk `.builder status`). */
const BUILDERS = {
  Button,
  ButtonV2,
  ButtonV3,
  Carousel,
  Poll,
  AIRich,
  Rich: createRich,
  A2UI,
  LiveMessage: createLiveMessage,
  Quorum: createQuorum,
  Digest: createDigest
};

/** Nama pendek → kelas/factory, untuk pencarian cepat. */
function builderOf(name) {
  const key = Object.keys(BUILDERS).find(k => k.toLowerCase() === String(name || "").toLowerCase());
  return key ? { name: key, factory: BUILDERS[key] } : null;
}

/** Hub: `MB.Button`, `MB.sendRich`, … sama seperti MessageBuilder di lib acuan. */
const MessageBuilder = {
  version: MESSAGE_BUILDER_VERSION,
  parity: BUILDER_PARITY,
  builders: BUILDERS,
  builderOf,
  // builder pesan
  Button,
  ButtonV2,
  ButtonV3,
  Carousel,
  Poll,
  // rich
  AIRich,
  RichLayout,
  createRich,
  jap,
  japRich,
  createJapRich,
  buildRich,
  buildJapRich,
  sendRich,
  sendJapRich,
  ONE_LINER_KEYS,
  renderAIRichSectionsAsText,
  buildPlainAIRichContent,
  resolveAIRichCompatMode,
  AIRICH_COMPAT_MODES,
  // A2UI / bloks
  A2UI,
  sendA2UIWidget,
  sendA2UI,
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
  decodeBloksWidget,
  sendBloksWidget,
  // pesan hidup
  createLiveMessage,
  progressRenderer,
  // koordinasi
  createQuorum,
  renderQuorum,
  sendQuorum,
  createDigest,
  restoreDigest,
  renderDigest,
  startDigest,
  // alat bantu
  BaseBuilder,
  Toolkit,
  relayRich,
  hasRichPayload,
  newMsgId,
  bizNode,
  progressBar,
  formatDuration
};

const MB = MessageBuilder;

export {
  MessageBuilder,
  MB,
  BUILDERS,
  builderOf,
  BUILDER_PARITY,
  MESSAGE_BUILDER_VERSION,
  BUILD_TAG,
  mintId,
  BaseBuilder,
  Toolkit,
  Button,
  ButtonV2,
  ButtonV3,
  Carousel,
  Poll,
  AIRich,
  RichLayout,
  createRich,
  jap,
  japRich,
  createJapRich,
  Rich,
  buildRich,
  buildJapRich,
  sendRich,
  sendJapRich,
  ONE_LINER_KEYS,
  renderAIRichSectionsAsText,
  buildPlainAIRichContent,
  resolveAIRichCompatMode,
  AIRICH_COMPAT_MODES,
  A2UI,
  sendA2UIWidget,
  sendA2UI,
  bizNode,
  a2uiNode,
  isA2uiNode,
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
  decodeBloksWidget,
  sendBloksWidget,
  A2UI_DEFAULT_CATALOG,
  A2UI_DEFAULT_VERSION,
  createLiveMessage,
  progressRenderer,
  MIN_THROTTLE_MS,
  DEFAULT_THROTTLE_MS,
  DEFAULT_MAX_EDITS,
  MAX_CONSECUTIVE_ERRORS,
  createQuorum,
  renderQuorum,
  sendQuorum,
  QUORUM_VOTES,
  QUORUM_TERMINAL,
  createDigest,
  restoreDigest,
  renderDigest,
  startDigest,
  DIGEST_WINDOWS,
  DEFAULT_MAX_EVENTS,
  DEFAULT_MAX_LINES,
  progressBar,
  formatDuration,
  relayRich,
  hasRichPayload,
  newMsgId
};
