// @generated wudysoft-api — /api/other/artinama
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "other/artinama",
  name: "other-artinama",
  params: ["nama"],
  required: ["nama"],
  primary: "nama",
  image: null,
  title: "Artinama",
  kind: "data",
  resp: ["success", "result"]
};

export default {
  name: "other-artinama",
  aliases: ["otherartinama"],
  description: "Artinama (API other)",
  example: "other-artinama <nama>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
