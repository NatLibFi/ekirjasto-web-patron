import type { NextApiRequest, NextApiResponse } from "next";
import {
  buildLibraryData,
  fetchAuthDocument,
  getAuthDocUrl
} from "dataflow/getLibraryData";
import {
  EKIRJASTO_AUTH_TYPE,
  EKIRJASTO_IDENTITY_SESSION_COOKIE
} from "utils/constants";

type ResponseData = { sent: true } | { message: string };

const supportedLocales = ["fi", "sv", "en"];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>
) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ message: "Method not allowed." });
    return;
  }

  const sessionToken = req.cookies[EKIRJASTO_IDENTITY_SESSION_COOKIE];
  if (!sessionToken) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const { index, email, locale } = req.body ?? {};
  const dependentIndex = Number(index);
  if (
    !Number.isInteger(dependentIndex) ||
    dependentIndex < 0 ||
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !supportedLocales.includes(locale)
  ) {
    res.status(400).json({ message: "Invalid invitation details." });
    return;
  }

  let stage = "load_auth_document";
  try {
    const authDocUrl = await getAuthDocUrl("ekirjasto");
    const authDocument = await fetchAuthDocument(authDocUrl);
    const libraryData = buildLibraryData(authDocument, "ekirjasto");
    const identityStartHref = libraryData.authMethods
      .find(method => method.type === EKIRJASTO_AUTH_TYPE)
      ?.links?.find(link => link.rel === "tunnistus_start")?.href;

    if (!identityStartHref) {
      res.status(503).json({ message: "Identity service is not configured." });
      return;
    }

    const apiOrigin = new URL(identityStartHref).origin;
    const token = sessionToken.startsWith("Bearer ")
      ? sessionToken.slice("Bearer ".length)
      : sessionToken;
    const authorization = `Bearer ${token}`;

    stage = "fetch_userinfo";
    const userInfoResponse = await fetch(
      new URL("/v1/auth/userinfo", apiOrigin).toString(),
      { headers: { authorization, accept: "application/json" } }
    );
    if (!userInfoResponse.ok) {
      console.warn("Dependent invitation upstream response failed", {
        stage,
        status: userInfoResponse.status
      });
      res
        .status(userInfoResponse.status === 401 ? 401 : 502)
        .json({ message: "Could not identify the signed-in user." });
      return;
    }

    const userInfo = await userInfoResponse.json();
    if (typeof userInfo.sub !== "string" || !userInfo.sub) {
      res
        .status(502)
        .json({ message: "Identity response is missing its subject." });
      return;
    }

    stage = "fetch_relations";
    const relationsResponse = await fetch(
      new URL(
        `/v1/identities/${encodeURIComponent(userInfo.sub)}/relations`,
        apiOrigin
      ).toString(),
      { headers: { authorization, accept: "application/json" } }
    );
    if (!relationsResponse.ok) {
      console.warn("Dependent invitation upstream response failed", {
        stage,
        status: relationsResponse.status
      });
      res
        .status(relationsResponse.status === 401 ? 401 : 502)
        .json({ message: "Could not retrieve the selected dependent." });
      return;
    }

    const relations = await relationsResponse.json();
    const dependent = Array.isArray(relations.items)
      ? relations.items.find(
          (item: any) =>
            item.index === dependentIndex &&
            typeof item.firstName === "string" &&
            typeof item.lastName === "string" &&
            typeof item.govId === "string"
        )
      : undefined;

    if (!dependent) {
      res
        .status(400)
        .json({ message: "The selected dependent is unavailable." });
      return;
    }

    stage = "send_invitation";
    const inviteResponse = await fetch(
      new URL("/v1/identities/invite", apiOrigin).toString(),
      {
        method: "POST",
        headers: {
          authorization,
          accept: "application/json",
          "content-type": "application/json"
        },
        body: JSON.stringify({
          locale,
          firstName: dependent.firstName,
          lastName: dependent.lastName,
          index: dependent.index,
          govId: dependent.govId,
          email,
          role: "customer"
        })
      }
    );

    if (!inviteResponse.ok) {
      console.warn("Dependent invitation upstream response failed", {
        stage,
        status: inviteResponse.status
      });
      res.status(502).json({ message: "Could not send the invitation." });
      return;
    }

    res.status(200).json({ sent: true });
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error("Dependent invitation failed", { stage, errorName });
    res.status(502).json({ message: "Could not send the invitation." });
  }
}
