import type { NextApiRequest, NextApiResponse } from "next";
import fetchMock from "jest-fetch-mock";
import handler from "pages/api/dependents/invite";
import {
  buildLibraryData,
  fetchAuthDocument,
  getAuthDocUrl
} from "dataflow/getLibraryData";
import {
  EKIRJASTO_AUTH_TYPE,
  EKIRJASTO_IDENTITY_SESSION_COOKIE
} from "utils/constants";

jest.mock("dataflow/getLibraryData", () => ({
  buildLibraryData: jest.fn(),
  fetchAuthDocument: jest.fn(),
  getAuthDocUrl: jest.fn()
}));

type MockApiResponse = {
  statusCode: number;
  body?: unknown;
  headers: Record<string, string>;
  setHeader: (name: string, value: string) => MockApiResponse;
  status: (statusCode: number) => MockApiResponse;
  json: (body: unknown) => MockApiResponse;
  end: () => MockApiResponse;
};

function createResponse(): MockApiResponse {
  const response = ({
    statusCode: 200,
    headers: {} as Record<string, string>,
    setHeader(this: MockApiResponse, name: string, value: string) {
      this.headers[name] = value;
      return this;
    },
    status(this: MockApiResponse, statusCode: number) {
      this.statusCode = statusCode;
      return this;
    },
    json(this: MockApiResponse, body: unknown) {
      this.body = body;
      return this;
    },
    end(this: MockApiResponse) {
      return this;
    }
  } as unknown) as MockApiResponse;

  return response;
}

describe("dependent invitation API", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    fetchMock.resetMocks();

    (getAuthDocUrl as jest.Mock).mockResolvedValue(
      "https://catalog.test/authentication_document"
    );
    (fetchAuthDocument as jest.Mock).mockResolvedValue({});
    (buildLibraryData as jest.Mock).mockReturnValue({
      authMethods: [
        {
          type: EKIRJASTO_AUTH_TYPE,
          links: [
            {
              rel: "tunnistus_start",
              href: "https://identity.test/v1/auth/tunnistus/start"
            }
          ]
        }
      ]
    });
  });

  it("sends an invitation for the selected dependent", async () => {
    fetchMock.mockResponseOnce(JSON.stringify({ sub: "identity-123" }));
    fetchMock.mockResponseOnce(
      JSON.stringify({
        items: [
          {
            index: 4,
            firstName: "Hulianna",
            lastName: "Test",
            govId: "test-person-id"
          }
        ]
      })
    );
    fetchMock.mockResponseOnce("", { status: 204 });

    const req = ({
      method: "POST",
      cookies: { [EKIRJASTO_IDENTITY_SESSION_COOKIE]: "session-token" },
      body: { index: 4, email: "recipient@example.com", locale: "fi" }
    } as unknown) as NextApiRequest;
    const res = createResponse();

    await handler(req, (res as unknown) as NextApiResponse);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ sent: true });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(String(fetchMock.mock.calls[0][0])).toBe(
      "https://identity.test/v1/auth/userinfo"
    );
    expect(String(fetchMock.mock.calls[1][0])).toBe(
      "https://identity.test/v1/identities/identity-123/relations"
    );
    expect(String(fetchMock.mock.calls[2][0])).toBe(
      "https://identity.test/v1/identities/invite"
    );
    expect(fetchMock.mock.calls[2][1]).toEqual(
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          authorization: "Bearer session-token",
          "content-type": "application/json"
        }),
        body: JSON.stringify({
          locale: "fi",
          firstName: "Hulianna",
          lastName: "Test",
          index: 4,
          govId: "test-person-id",
          email: "recipient@example.com",
          role: "customer"
        })
      })
    );
  });
});
