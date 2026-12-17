import { notFound } from "next/navigation";
import ServiceCriteriaPage from "@/components/weddingDetailComponents/ServiceCriteriaPage";
import { SERVICE_CRITERIA } from "@/config/serviceCriteria";

// Access is checked once in the planner layout (REQ-118). The step itself needs no server data, so steps 1-6 are
// prerendered and switching between them is instant.
// Signed-in only, so there is no signed-out shell to validate as an instant navigation (see the account layout).
export const instant = false;

export function generateStaticParams() {
  return Object.keys(SERVICE_CRITERIA).map((serviceId) => ({ serviceId }));
}

export default async function CriteriaPage({ params }: { params: Promise<{ serviceId: string }> }) {
  const { serviceId } = await params;
  if (!/^[1-6]$/.test(serviceId) || !Object.hasOwn(SERVICE_CRITERIA, Number(serviceId))) notFound();
  return <ServiceCriteriaPage serviceId={Number(serviceId)} />;
}
