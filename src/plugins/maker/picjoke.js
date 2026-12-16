// @generated wudysoft-api — /api/maker/picjoke
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/picjoke",
  name: "picjoke",
  params: ["input", "index", "page", "imgSrc"],
  required: ["input"],
  primary: "input",
  image: null,
  title: "Picjoke",
  kind: "image",
  resp: ["imageUrl", "message"]
};

export default {
  name: "picjoke",
  aliases: [],
  description: "Picjoke (API maker)",
  example: "picjoke <input>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
