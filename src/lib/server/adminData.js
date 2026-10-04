import "server-only";
import { getFirebaseAdminFirestore } from "@/lib/server/firebaseAdmin";

const stamp = (value) => value?.toDate?.()?.toISOString?.() || value || null;
const clean = (snapshot) => ({ id: snapshot.id, ...snapshot.data(), createdAt: stamp(snapshot.data()?.createdAt), updatedAt: stamp(snapshot.data()?.updatedAt), lastActiveAt: stamp(snapshot.data()?.lastActiveAt) });
async function count(collection, filter) { let query = getFirebaseAdminFirestore().collection(collection); if (filter) query = query.where(filter[0], filter[1], filter[2]); return (await query.count().get()).data().count; }
export async function getAdminDashboard() {
  const [users, invitations, orders, published, drafts, templates, recentUsers, recentOrders] = await Promise.all([
    count("users"), count("invitations"), count("orders"), count("invitations", ["status", "==", "published"]), count("invitations", ["status", "==", "draft"]), count("templates"),
    getFirebaseAdminFirestore().collection("users").orderBy("createdAt", "desc").limit(5).get().catch(() => ({ docs: [] })),
    getFirebaseAdminFirestore().collection("orders").orderBy("createdAt", "desc").limit(5).get().catch(() => ({ docs: [] }))
  ]);
  const paid = (await getFirebaseAdminFirestore().collection("orders").where("paymentStatus", "==", "paid").get()).docs;
  const productionPaid = paid.filter((doc) => doc.data()?.isTest !== true && doc.data()?.paymentMode !== "test" && doc.data()?.environment !== "sandbox");
  const sandboxOrders = (await getFirebaseAdminFirestore().collection("orders").where("environment", "==", "sandbox").get()).size;
  const revenue = productionPaid.reduce((sum, doc) => sum + (Number(doc.data()?.amount) || 0), 0);
  return { metrics: { users, invitations, orders, published, drafts, templates, paid: paid.length, sandboxOrders, revenue }, recentUsers: recentUsers.docs.map(clean), recentOrders: recentOrders.docs.map(clean) };
}
export async function listAdminCollection(collection, limit = 50) { const snapshot = await getFirebaseAdminFirestore().collection(collection).orderBy("createdAt", "desc").limit(limit).get().catch(async () => getFirebaseAdminFirestore().collection(collection).limit(limit).get()); return snapshot.docs.map(clean); }
