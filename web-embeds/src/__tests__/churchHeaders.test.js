// APO-20377: the apex and www landing has no church. Sending x-church as
// "undefined" makes the API fail the schema bootstrap and blanks the page.
import { ApolloLink, Observable, execute, gql } from "@apollo/client";
import apollosApiLink from "@apollosproject/web-shared/client/apollosApiLink";
import initCache from "@apollosproject/web-shared/client/initCache";

import { getChurchSlug } from "../../../micro-service/src/utils";

const schemaResponse = { data: { __schema: { types: [] } } };

describe("micro-service getChurchSlug", () => {
  const env = process.env.NODE_ENV;
  afterEach(() => {
    process.env.NODE_ENV = env;
  });

  it.each(["www.apollos.church", "apollos.church"])(
    "%s names no church",
    (host) => {
      process.env.NODE_ENV = "production";
      expect(getChurchSlug(host)).toBeNull();
    }
  );

  it("a church subdomain names that church", () => {
    process.env.NODE_ENV = "production";
    expect(getChurchSlug("apollos-demo.apollos.church")).toBe("apollos_demo");
  });
});

describe("x-church header", () => {
  beforeEach(() => {
    global.fetch = jest.fn(() =>
      Promise.resolve({ json: () => Promise.resolve(schemaResponse) })
    );
  });

  it.each([undefined, null])(
    "initCache sends no x-church when church is %p",
    async (church) => {
      await initCache(null, { church });
      const { headers } = global.fetch.mock.calls[0][1];
      expect(headers).not.toHaveProperty("x-church");
    }
  );

  it("initCache sends x-church for a church", async () => {
    await initCache(null, { church: "apollos_demo" });
    expect(global.fetch.mock.calls[0][1].headers["x-church"]).toBe(
      "apollos_demo"
    );
  });

  const headersFor = (church) =>
    new Promise((resolve) => {
      const capture = new ApolloLink(
        (operation) =>
          new Observable((observer) => {
            resolve(operation.getContext().headers);
            observer.complete();
          })
      );
      execute(ApolloLink.from([apollosApiLink(church), capture]), {
        query: gql`
          {
            __typename
          }
        `,
      }).subscribe({});
    });

  it("apollosApiLink sends no x-church without a church", async () => {
    expect(await headersFor(undefined)).not.toHaveProperty("x-church");
  });

  it("apollosApiLink sends x-church for a church", async () => {
    expect((await headersFor("apollos_demo"))["x-church"]).toBe("apollos_demo");
  });
});
