import { createRouteHandler } from "uploadthing/server";
import { ourFileRouter } from "./core";

const handler = createRouteHandler({
  router: ourFileRouter, // ya jo bhi aapka router name hai
});
export { handler as GET, handler as POST };