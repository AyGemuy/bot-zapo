// @generated wudysoft-api — /api/tools/js-confuser
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/js-confuser",
  name: "js-confuser",
  params: ["code"],
  required: ["code"],
  primary: "code",
  image: null,
  title: "Js Confuser",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "js-confuser",
  aliases: ["jsconfuser"],
  description: "Js Confuser (API tools)",
  example: "js-confuser <code>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
