// @generated wudysoft-api — /api/download/spotify
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/spotify","name":"download-spotify","versions":[1,2,3,4,5,6,7,8,9],"params":["url","action","q","raw"],"required":[],"actions":["play","search","detail","track","album","artist","playlist","lyrics","search_lyrics","download"],"options":{"action":["play","search","detail","track","album","artist","playlist","lyrics","search_lyrics","download"]},"primary":"url","image":null,"title":"Spotify","kind":"audio","resp":["status","message","data","jobId","downloadLink","post","title","artist","album","duration_ms","thumbnail","preview_url"]};

export default {
  name: "download-spotify",
  aliases: ["downloadspotify"],
  description: "Spotify (API download) · 9 versi",
  example: "download-spotify <url> --v 9",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
