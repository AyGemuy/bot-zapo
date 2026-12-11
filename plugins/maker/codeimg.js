// @generated wudysoft-api — /api/maker/codeimg (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/codeimg",
  name: "codeimg",
  params: ["code", "preferences"],
  required: ["code"],
  method: "post",
  primary: "code",
  image: null,
  title: "Codeimg"
};

export default {
  name: "codeimg",
  aliases: [],
  description: "Codeimg (API maker)",
  example: "codeimg <code>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
