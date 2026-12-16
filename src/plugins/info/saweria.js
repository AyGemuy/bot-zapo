// @generated wudysoft-api — /api/info/saweria
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "info/saweria",
  name: "saweria",
  versions: [1, 2],
  params: ["action"],
  required: [],
  actions: [
    "login",
    "logout",
    "balance",
    "availableBalance",
    "transactions",
    "milestoneProgress",
    "leaderboard",
    "vote",
    "fakeDonation",
    "setStreamKey",
    "getStreamKey",
    "donations",
    "create_qr",
    "cek_pay",
    "register",
    "get_user",
    "get_saweria",
    "set_token",
    "set_saweria",
    "create_payment",
    "send_payment",
    "status",
    "get_balance",
    "get_transaction"
  ],
  primary: null,
  image: null,
  title: "Saweria",
  kind: "text",
  resp: [
    "success",
    "user",
    "message",
    "balance",
    "availableBalance",
    "transactions",
    "milestoneProgress",
    "leaderboard",
    "vote",
    "streamKey",
    "status",
    "msg"
  ]
};

export default {
  name: "saweria",
  aliases: [],
  description: "Saweria (API info) · 2 versi",
  example: "saweria --v 2",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
