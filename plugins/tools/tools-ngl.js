// @generated wudysoft-api — /api/tools/ngl (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/ngl",
  name: "tools-ngl",
  params: ["link", "message", "type"],
  required: ["link", "message"],
  primary: "link",
  image: null,
  title: "Ngl",
  kind: "text",
  resp: ["message"]
};

export default {
  name: "tools-ngl",
  aliases: ["toolsngl"],
  description: "Ngl (API tools)",
  example: "tools-ngl <link>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
