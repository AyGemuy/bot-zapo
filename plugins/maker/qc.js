// @generated wudysoft-api — /api/maker/qc (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/qc",
  name: "qc",
  params: [
    "type",
    "format",
    "backgroundColor",
    "width",
    "height",
    "scale",
    "avatar",
    "id",
    "username",
    "photo",
    "text",
    "reply",
    "replyId",
    "replyUsername",
    "replyPhoto",
    "replyText"
  ],
  required: [],
  primary: "text",
  image: "photo",
  title: "Qc"
};

export default {
  name: "qc",
  aliases: [],
  description: "Qc (API maker)",
  example: "qc <text>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
