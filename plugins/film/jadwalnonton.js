// @generated wudysoft-api — /api/film/jadwalnonton
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "film/jadwalnonton",
  name: "jadwalnonton",
  params: ["location", "theater", "detail"],
  required: [],
  primary: null,
  image: null,
  title: "Jadwalnonton",
  kind: "image",
  resp: [
    "message",
    "usage",
    "example",
    "nextUsage",
    "availableLocations",
    "availableTheaters",
    "title",
    "address",
    "image",
    "mapUrl",
    "dates",
    "movies"
  ]
};

export default {
  name: "jadwalnonton",
  aliases: [],
  description: "Jadwalnonton (API film)",
  example: "jadwalnonton",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
