import { beforeEach, expect, test } from "vitest";
import { createDemoApi } from "./demo-api";

let call: (method: string, path: string, body?: unknown) => Promise<{ status: number; data: any }>;

beforeEach(() => {
  const api = createDemoApi();
  call = async (method, path, body) => {
    const res = await api(path, { method, body: body ? JSON.stringify(body) : undefined });
    return { status: res.status, data: await res.json() };
  };
});

const firstFree = async () =>
  (await call("GET", "/assets")).data.find((a: any) => a.status === "Available");

test("the dashboard adds up to the asset list", async () => {
  const { data: stats } = await call("GET", "/dashboard/stats");
  const { data: assets } = await call("GET", "/assets");
  expect(stats.total).toBe(assets.length);
  expect(stats.assigned).toBe(assets.filter((a: any) => a.assignedTo).length);
});

test("nobody who has left still holds equipment", async () => {
  const { data: users } = await call("GET", "/users");
  expect(users.filter((u: any) => u.status === "Inactive").flatMap((u: any) => u.assetIds)).toEqual(
    [],
  );
});

test("an asset can be handed out once, then returned", async () => {
  const asset = await firstFree();
  expect(
    (await call("POST", "/assignments/assign", { assetId: asset.id, userId: "U0002" })).status,
  ).toBe(201);
  expect(
    (await call("POST", "/assignments/assign", { assetId: asset.id, userId: "U0003" })).data.error,
  ).toMatch(/already assigned/);
  expect((await call("GET", "/users/U0002")).data.assetIds).toContain(asset.id);

  await call("POST", "/assignments/return", { assetId: asset.id });
  const { data: user } = await call("GET", "/users/U0002");
  expect(user.assetIds).not.toContain(asset.id);
  expect(user.pastAssetIds).toContain(asset.id);
  const { data: history } = await call("GET", "/assignments/history");
  expect(history.slice(0, 2).map((h: any) => h.status)).toEqual(["Returned", "Assigned"]);
});

test("making someone inactive takes back everything they hold", async () => {
  const { data: users } = await call("GET", "/users");
  const holder = users.find((u: any) => u.assetIds.length > 0);
  await call("PUT", `/users/${holder.id}`, { ...holder, status: "Inactive" });
  expect((await call("GET", `/users/${holder.id}`)).data.assetIds).toEqual([]);
  expect((await call("GET", `/assets/${holder.assetIds[0]}`)).data.status).toBe("Available");
});

test("custom asset types can be added and removed, built-in ones cannot", async () => {
  const { data: type } = await call("POST", "/masters/asset-types", {
    name: "Drone",
    schema: [{ name: "range" }],
  });
  expect((await call("POST", "/masters/asset-types", { name: "Drone" })).status).toBe(409);
  expect((await call("DELETE", `/masters/asset-types/${type.id}`)).status).toBe(200);
  expect((await call("DELETE", "/masters/asset-types/1")).status).toBe(403);
});

test("a wrong password and an unknown asset are refused", async () => {
  expect((await call("POST", "/auth/login", { username: "admin", password: "nope" })).status).toBe(
    401,
  );
  expect((await call("GET", "/assets/nothing")).status).toBe(404);
});
