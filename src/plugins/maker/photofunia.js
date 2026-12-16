// @generated wudysoft-api — /api/maker/photofunia
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/photofunia",
  name: "photofunia",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Photofunia",
  kind: "data",
  resp: ["results"]
};

export default {
  name: "photofunia",
  aliases: [],
  description: "Photofunia (API maker)",
  example: "photofunia",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
