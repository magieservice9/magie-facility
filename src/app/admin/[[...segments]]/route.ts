const emptyNotFound = () =>
  new Response(null, {
    status: 404,
    headers: {
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });

export const GET = emptyNotFound;
export const HEAD = emptyNotFound;
export const POST = emptyNotFound;
export const PUT = emptyNotFound;
export const PATCH = emptyNotFound;
export const DELETE = emptyNotFound;
export const OPTIONS = emptyNotFound;
