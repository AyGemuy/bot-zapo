// @generated wudysoft-api — /api/search/subdomain (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/subdomain","name":"search-subdomain","versions":[1],"v":{"1":{"params":["domain"],"required":["domain"]}},"params":["domain"],"required":["domain"],"primary":"domain","image":null,"title":"Subdomain"};

export default {
  name: "search-subdomain",
  aliases: ["searchsubdomain"],
  description: "Subdomain (API search) · 1 versi",
  example: "search-subdomain <domain> --v 1",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
