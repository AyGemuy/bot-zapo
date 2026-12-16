// @generated wudysoft-api — /api/tools/am-prem
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/am-prem",
  name: "am-prem",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Am Prem",
  kind: "data",
  resp: ["status", "result", "count", "key"]
};

export default {
  name: "am-prem",
  aliases: ["amprem"],
  description: "Am Prem (API tools)",
  example: "am-prem",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
