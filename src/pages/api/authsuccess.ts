import { fetchEAuthToken } from "auth/ekirjastoFetch";
import type { NextApiRequest, NextApiResponse } from "next";
import { serialize } from "cookie";
import { APP_CONFIG } from "utils/env";
import { buildLibraryData, fetchAuthDocument } from "dataflow/getLibraryData";
import {
  EKIRJASTO_AUTH_TYPE,
  EKIRJASTO_IDENTITY_SESSION_COOKIE
} from "utils/constants";

type ResponseData = {
  message: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>
) {
  // Handle POST method to /api/authsuccess
  if (req.method === "POST") {
    // Available in the result are result, token and exp (token expiration time)
    const { result, token, exp } = req.body;

    //If the authentication was successful
    if (result === "success") {
      const expiresAt = typeof exp === "number" ? exp : Number(exp);
      const maxAge = Math.floor(expiresAt / 1000 - Date.now() / 1000);
      if (!token || !Number.isFinite(expiresAt) || maxAge <= 0) {
        res.status(400).json({ message: "Invalid authentication response." });
        return;
      }

      // Get authenticateHref from our AppConfigs so we find a suitable link for getting the authenticate link for ekirjasto
      const authenticateHref = await fetchEkirjastoAuthenticationLink();

      // Get circulation token
      const { access_token: accessToken } = await fetchEAuthToken(
        authenticateHref,
        token
      );

      // Set the circulation token as a cookie that can be read on the other page and stored
      const secureCookie = process.env.NODE_ENV === "production";
      res.setHeader("Set-Cookie", [
        serialize("access_token", accessToken, {
          httpOnly: false,
          path: "/"
        }),
        serialize(EKIRJASTO_IDENTITY_SESSION_COOKIE, token, {
          httpOnly: true,
          secure: secureCookie,
          sameSite: "lax",
          path: "/",
          maxAge
        })
      ]);

      // Redirect to back to ekirjasto
      res.writeHead(302, { Location: "/ekirjasto" });
      res.end();
    }
    if (result === "failure") {
      // TODO: handling of authentication failure
      res.status(401).redirect("/ekirjasto");
    }
  } else {
    // If any other request comes to this location, just redirect to ekirjasto
    res.status(200).redirect("/ekirjasto");
  }
}

async function fetchEkirjastoAuthenticationLink(): Promise<string | undefined> {
  // Extract ekirjasto information
  const library = APP_CONFIG.libraries.ekirjasto;
  // If for some reason we don't find the authentication document, return early
  if (!library?.authDocUrl) {
    return;
  }
  // Get the authentication document links for circulation authentication
  const authDoc = await fetchAuthDocument(library?.authDocUrl);
  const libraryData = buildLibraryData(authDoc, library?.title);
  const links = libraryData.authMethods.find(
    method => method.type === EKIRJASTO_AUTH_TYPE
  )?.links;
  // Get the authentication link
  const authenticateHref = links?.find(link => link.rel === "authenticate")
    ?.href;
  return authenticateHref;
}
