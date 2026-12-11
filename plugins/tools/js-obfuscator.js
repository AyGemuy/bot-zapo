// @generated wudysoft-api — /api/tools/js-obfuscator
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/js-obfuscator",
  name: "js-obfuscator",
  params: ["code"],
  required: ["code"],
  primary: "code",
  image: null,
  title: "Js Obfuscator",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "js-obfuscator",
  aliases: ["jsobfuscator"],
  description: "Js Obfuscator (API tools)",
  example: "js-obfuscator <code>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
