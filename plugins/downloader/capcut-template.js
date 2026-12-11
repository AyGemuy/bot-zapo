// @generated wudysoft-api — /api/download/capcut/template
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/capcut/template",
  name: "capcut-template",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Capcut Template",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "capcut-template",
  aliases: ["capcuttemplate"],
  description: "Capcut Template (API download)",
  example: "capcut-template <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
