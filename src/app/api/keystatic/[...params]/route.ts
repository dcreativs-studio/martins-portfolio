import { makeRouteHandler } from "@keystatic/next/route-handler";
import { editorEnabled } from "@/lib/editor";
import config from "../../../../../keystatic.config";

const handler = makeRouteHandler({ config });
const notFound = async () => new Response("Not found", { status: 404 });

export const GET = editorEnabled ? handler.GET : notFound;
export const POST = editorEnabled ? handler.POST : notFound;
