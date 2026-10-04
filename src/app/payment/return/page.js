import PaymentReturn from "@/components/payments/PaymentReturn";
export default async function PaymentReturnPage({ searchParams }) { const params = await searchParams; return <PaymentReturn orderId={params?.order_id || ""} />; }
