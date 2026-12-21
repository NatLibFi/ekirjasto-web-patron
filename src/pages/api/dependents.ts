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

type Dependent = {
  index: number;
  firstName: string;
  lastName: string;
};

type DependentsResponse = { items: Dependent[] } | { message: string };

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<DependentsResponse>
) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.status(405).json({ message: "Method not allowed." });
    return;
  }

  const sessionToken = req.cookies[EKIRJASTO_IDENTITY_SESSION_COOKIE];
  if (!sessionToken) {
    res.status(401).json({ message: "Authentication required." });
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
    stage = "fetch_userinfo";
    const token = sessionToken.startsWith("Bearer ")
      ? sessionToken.slice("Bearer ".length)
      : sessionToken;
    const authorization = `Bearer ${token}`;
    const userInfoResponse = await fetch(
      new URL("/v1/auth/userinfo", apiOrigin).toString(),
      { headers: { authorization, accept: "application/json" } }
    );

    if (!userInfoResponse.ok) {
      console.warn("Dependent lookup upstream response failed", {
        stage,
        status: userInfoResponse.status
      });
      res
        .status(userInfoResponse.status === 401 ? 401 : 502)
        .json({ message: "Could not retrieve the signed-in user's identity." });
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
      console.warn("Dependent lookup upstream response failed", {
        stage,
        status: relationsResponse.status
      });
      res
        .status(relationsResponse.status === 401 ? 401 : 502)
        .json({ message: "Could not retrieve dependents." });
      return;
    }

    stage = "parse_relations";
    const relations = await relationsResponse.json();
    const items = Array.isArray(relations.items)
      ? relations.items
          .filter(
            (item: any) =>
              Number.isInteger(item.index) &&
              typeof item.firstName === "string" &&
              typeof item.lastName === "string" &&
              typeof item.govId === "string"
          )
          .map((item: any) => ({
            index: item.index,
            firstName: item.firstName,
            lastName: item.lastName
          }))
      : [];

    res.status(200).json({ items });
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error("Dependent lookup failed", { stage, errorName });
    res.status(502).json({ message: "Could not retrieve dependents." });
  }
}
