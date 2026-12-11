// @generated wudysoft-api — /api/tools/onlineconvert
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/onlineconvert",
  name: "onlineconvert",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Onlineconvert",
  kind: "data",
  resp: ["status", "result", "meta"]
};

export default {
  name: "onlineconvert",
  aliases: [],
  description: "Onlineconvert (API tools)",
  example: "onlineconvert",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
