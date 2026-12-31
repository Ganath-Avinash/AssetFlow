/**
 * A stand-in for the Express + MySQL server, used when VITE_API_URL is not set.
 * It answers the same requests with the same shapes and rules as server/, from made-up
 * data held in memory. Nothing leaves the browser, and a reload starts fresh.
 */
import {
  assets as seedAssets,
  users as seedUsers,
  withdrawnReports as seedReports,
} from "./mock-data";

const VENDORS = ["Northwind Supplies", "BlueLeaf Systems", "Harbour Tech", "Summit Office Co."];
const DESIGNATIONS = [
  "Manager IT",
  "Sr. Engineer",
  "Junior Officer",
  "Asst. Manager",
  "Operations Officer",
  "Technician",
  "GM",
  "Director",
];
const STATUSES = ["Available", "Assigned", "Maintenance", "Expired"];

type Row = Record<string, any>;

const now = () => new Date().toISOString().slice(0, 16).replace("T", " ");
const unique = (values: string[]) => [...new Set(values)];

function createStore() {
  const assets: Row[] = structuredClone(seedAssets).map((a: Row, i: number) => ({
    ...a,
    vendor: VENDORS[i % VENDORS.length],
  }));
  const users: Row[] = structuredClone(seedUsers).map(({ assetIds: _ids, ...u }: Row) => u);
  const history: Row[] = [];
  let nextHistoryId = 1;
  const log = (
    assetId: string,
    userId: string | null,
    status: string,
    remarks: string,
    at = now(),
  ) => {
    const returned = status === "Returned";
    history.unshift({
      id: nextHistoryId++,
      assetId,
      userId,
      user: users.find((u) => u.id === userId)?.name ?? null,
      status,
      remarks,
      assignedDate: returned ? null : at,
      returnedDate: returned ? at : null,
      assignedBy: returned ? null : "Admin",
    });
  };
  for (const a of assets)
    if (a.assignedTo)
      log(a.id, a.assignedTo, "Assigned", "Asset assigned to user", `${a.purchaseDate} 09:30`);
  history
    .sort((x, y) => x.assignedDate.localeCompare(y.assignedDate))
    .forEach((h, i) => (h.id = i + 1));
  history.reverse();
  return {
    assets,
    users,
    history,
    log,
    reports: structuredClone(seedReports) as Row[],
    types: unique(assets.map((a) => a.type)).map((name, i) => ({
      id: i + 1,
      name,
      schema: null as unknown,
    })),
    departments: unique(users.map((u) => u.department)),
    locations: unique(assets.map((a) => a.location)),
    vendors: [...VENDORS],
    passwords: { admin: "demo", regular: "demo" } as Record<string, string>,
  };
}

type Store = ReturnType<typeof createStore>;

class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
const need = <T>(value: T | undefined, what: string): T => {
  if (value === undefined) throw new HttpError(404, `${what} not found`);
  return value;
};

/** What a list of assets returns: everything but the per-asset history. */
const listed = ({ history: _h, ...asset }: Row) => asset;

function withAssets(db: Store, user: Row) {
  const current = db.assets.filter((a) => a.assignedTo === user.id).map((a) => a.id);
  const past = unique(
    db.history.filter((h) => h.userId === user.id && h.status === "Returned").map((h) => h.assetId),
  );
  return { ...user, assetIds: current, pastAssetIds: past };
}

const vendorRow = (db: Store, name: string) => ({
  id: db.vendors.indexOf(name) + 1,
  name,
  assetsSupplied: db.assets.filter((a) => a.vendor === name).length,
});

function giveBack(db: Store, asset: Row, remarks: string) {
  db.log(asset.id, asset.assignedTo, "Returned", remarks);
  asset.assignedTo = null;
  asset.status = "Available";
}
function handOver(db: Store, asset: Row, userId: string, remarks: string) {
  need(
    db.users.find((u) => u.id === userId),
    "User",
  );
  asset.assignedTo = userId;
  asset.status = "Assigned";
  db.log(asset.id, userId, "Assigned", remarks);
}

function saveAsset(db: Store, asset: Row, { assignedTo, id: _id, ...data }: Row) {
  Object.assign(asset, data);
  if (data.vendor && !db.vendors.includes(data.vendor)) db.vendors.push(data.vendor);
  if (assignedTo && assignedTo !== asset.assignedTo) {
    if (asset.assignedTo) giveBack(db, asset, "Reassigned during asset update");
    handOver(db, asset, assignedTo, "Assigned during asset update");
  } else if (!assignedTo && asset.assignedTo) {
    giveBack(db, asset, "Unassigned during asset update");
  }
}

function handle(db: Store, method: string, path: string, body: Row): unknown {
  const [area, id, sub] = path.split("/").filter(Boolean).map(decodeURIComponent);
  const asset = (key = id) =>
    need(
      db.assets.find((a) => a.id === key),
      "Asset",
    );
  const user = () =>
    need(
      db.users.find((u) => u.id === id),
      "User",
    );

  switch (`${method} ${area}`) {
    case "POST auth": {
      if (id === "login") {
        if (!db.passwords[body.username] || db.passwords[body.username] !== body.password)
          throw new HttpError(401, "Invalid username or password");
        return { token: `demo-${body.username}`, role: body.username };
      }
      const role = localStorage.getItem("auth_role") ?? "";
      if (db.passwords[role] !== body.oldPassword)
        throw new HttpError(401, "Incorrect old password");
      db.passwords[role] = body.newPassword;
      return { message: "Password updated successfully" };
    }

    case "GET dashboard": {
      const count = (status: string) => db.assets.filter((a) => a.status === status).length;
      const soon = new Date();
      soon.setMonth(soon.getMonth() + 6);
      return {
        total: db.assets.length,
        assigned: count("Assigned"),
        available: count("Available"),
        maintenance: count("Maintenance"),
        warrantyExpiring: db.assets.filter(
          (a) => a.warrantyUntil && new Date(a.warrantyUntil) < soon,
        ).length,
        users: db.users.length,
        activeUsers: db.users.filter((u) => u.status === "Active").length,
        networkDevices: db.assets.filter((a) => a.network).length,
      };
    }

    case "GET assets": {
      if (!id) return db.assets.map(listed);
      const events = db.history
        .filter((h) => h.assetId === id)
        .map((h) => ({
          date: (h.assignedDate ?? h.returnedDate).slice(0, 10),
          action: h.remarks,
          by: h.assignedBy,
        }));
      const bought = {
        date: asset().purchaseDate,
        action: "Asset procured and added to inventory",
        by: "Admin",
      };
      return { ...asset(), history: [...events, bought] };
    }
    case "POST assets": {
      const newId = body.id || crypto.randomUUID();
      if (db.assets.some((a) => a.id === newId))
        throw new HttpError(500, "An asset with this ID already exists");
      const created: Row = { status: "Available", ...body, id: newId, assignedTo: null };
      db.assets.push(created);
      saveAsset(db, created, body);
      return { message: "Asset created successfully", id: newId };
    }
    case "PUT assets":
      saveAsset(db, asset(), body);
      return { message: "Asset updated successfully" };

    case "GET users":
      return id ? withAssets(db, user()) : db.users.map((u) => withAssets(db, u));
    case "POST users": {
      if (db.users.some((u) => u.empId === body.empId))
        throw new HttpError(500, "An employee with this ID already exists");
      const newId = body.id || crypto.randomUUID();
      db.users.push({ status: "Active", ...body, id: newId });
      return { message: "User created successfully", id: newId };
    }
    case "PUT users": {
      const { assetIds: _a, pastAssetIds: _p, id: _i, ...data } = body;
      Object.assign(user(), data);
      if (data.status === "Inactive")
        for (const a of db.assets)
          if (a.assignedTo === id) giveBack(db, a, "Auto-returned due to user becoming inactive");
      return { message: "User updated successfully" };
    }

    case "GET assignments":
      return db.history;
    case "POST assignments": {
      const target = asset(body.assetId);
      if (id === "assign") {
        if (target.assignedTo) throw new HttpError(500, "Asset is already assigned");
        handOver(db, target, body.userId, body.remarks || "Asset assigned to user");
        return { message: "Asset assigned successfully" };
      }
      if (!target.assignedTo) throw new HttpError(500, "Asset is not currently assigned");
      giveBack(db, target, body.remarks || "Asset returned to store");
      return { message: "Asset returned successfully" };
    }

    case "GET withdrawals":
      return db.reports;
    case "POST withdrawals": {
      const report = { ...body, id: String(db.reports.length + 1), slNo: db.reports.length + 1 };
      db.reports.push(report);
      return report;
    }

    case "GET vendors": {
      if (!id) return [...db.vendors].sort().map((name) => vendorRow(db, name));
      const name = need(db.vendors[Number(id) - 1], "Vendor");
      return sub === "assets"
        ? db.assets.filter((a) => a.vendor === name).map(listed)
        : vendorRow(db, name);
    }

    case "GET masters": {
      if (id === "asset-types") return db.types;
      if (id === "departments")
        return db.departments.map((department_name) => ({ department_name }));
      if (id === "locations") return db.locations.map((location_name) => ({ location_name }));
      if (id === "designations")
        return DESIGNATIONS.map((designation_name) => ({ designation_name }));
      if (id === "asset-status") return STATUSES.map((status_name) => ({ status_name }));
      break;
    }
    case "POST masters": {
      if (!body.name) throw new HttpError(400, "Name is required");
      if (db.types.some((t) => t.name === body.name))
        throw new HttpError(409, "Asset type already exists");
      const type = {
        id: Math.max(...db.types.map((t) => t.id)) + 1,
        name: body.name,
        schema: body.schema ?? null,
      };
      db.types.push(type);
      return type;
    }
    case "DELETE masters": {
      const type = need(
        db.types.find((t) => String(t.id) === sub),
        "Asset type",
      );
      if (type.schema === null) throw new HttpError(403, "Cannot delete default asset types");
      if (db.assets.some((a) => a.type === type.name))
        throw new HttpError(
          400,
          "Cannot delete this asset type because there are assets assigned to it.",
        );
      db.types.splice(db.types.indexOf(type), 1);
      return { message: "Asset type deleted successfully" };
    }
  }
  throw new HttpError(404, "Not found");
}

export function createDemoApi() {
  const db = createStore();
  return async (path: string, options: RequestInit = {}): Promise<Response> => {
    const method = options.method ?? "GET";
    try {
      const body = options.body ? JSON.parse(String(options.body)) : {};
      return Response.json(handle(db, method, path, body), {
        status: method === "POST" ? 201 : 200,
      });
    } catch (err) {
      if (err instanceof HttpError)
        return Response.json({ error: err.message }, { status: err.status });
      throw err;
    }
  };
}
