// @generated wudysoft-api — /api/tools/html2img
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/html2img",
  name: "tools-html2img",
  versions: [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26
  ],
  params: ["html"],
  required: [],
  primary: "html",
  image: null,
  title: "Html2img",
  kind: "data",
  resp: ["url", "apiUrl", "meta", "ok", "data", "error", "fileName", "outputFormat"]
};

export default {
  name: "tools-html2img",
  aliases: ["toolshtml2img"],
  description: "Html2img (API tools) · 26 versi",
  example: "tools-html2img <html> --v 26",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
