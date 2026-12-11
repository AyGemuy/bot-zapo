// @generated wudysoft-api — /api/tools/get-contact
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/get-contact",
  name: "get-contact",
  params: ["number"],
  required: ["number"],
  primary: "number",
  image: null,
  title: "Get Contact",
  kind: "data",
  resp: ["status", "error", "result"]
};

export default {
  name: "get-contact",
  aliases: ["getcontact"],
  description: "Get Contact (API tools)",
  example: "get-contact <number>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
