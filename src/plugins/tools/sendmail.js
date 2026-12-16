// @generated wudysoft-api — /api/tools/sendmail
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/sendmail",
  name: "sendmail",
  versions: [1, 2, 3],
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Sendmail",
  kind: "text",
  resp: ["success", "data", "message", "result"]
};

export default {
  name: "sendmail",
  aliases: [],
  description: "Sendmail (API tools) · 3 versi",
  example: "sendmail --v 3",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
