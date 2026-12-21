import type { NextApiRequest, NextApiResponse } from "next";
import { serialize } from "cookie";
import { EKIRJASTO_IDENTITY_SESSION_COOKIE } from "utils/constants";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "DELETE") {
    res.setHeader("Allow", "DELETE");
    res.status(405).end();
    return;
  }

  res.setHeader("Cache-Control", "no-store");
  res.setHeader(
    "Set-Cookie",
    serialize(EKIRJASTO_IDENTITY_SESSION_COOKIE, "", {
      expires: new Date(0),
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/"
    })
  );
  res.status(204).end();
}
