import { capabilityCatalog } from "./workforce";
import { DEPARTMENT_SLUGS, workerSlug, type Department, type Worker } from "./worker-schema";
import businessIntelligence from "@/content/workers/business-intelligence.json";
import customerService from "@/content/workers/customer-service.json";
import documentManagement from "@/content/workers/document-management.json";
import ecommerce from "@/content/workers/ecommerce.json";
import facilitiesRealEstate from "@/content/workers/facilities-real-estate.json";
import fieldService from "@/content/workers/field-service.json";
import financeAccounting from "@/content/workers/finance-accounting.json";
import fleetManagement from "@/content/workers/fleet-management.json";
import hrHumanCapital from "@/content/workers/hr-human-capital.json";
import inventoryWarehouse from "@/content/workers/inventory-warehouse.json";
import itSystemsIntegration from "@/content/workers/it-systems-integration.json";
import legalComplianceRisk from "@/content/workers/legal-compliance-risk.json";
import maintenanceEam from "@/content/workers/maintenance-eam.json";
import manufacturingProduction from "@/content/workers/manufacturing-production.json";
import marketing from "@/content/workers/marketing.json";
import pointOfSale from "@/content/workers/point-of-sale.json";
import procurementPurchasing from "@/content/workers/procurement-purchasing.json";
import projectManagement from "@/content/workers/project-management.json";
import qualityManagement from "@/content/workers/quality-management.json";
import rdPlm from "@/content/workers/rd-plm.json";
import salesCrm from "@/content/workers/sales-crm.json";
import supplyChainLogistics from "@/content/workers/supply-chain-logistics.json";
import treasuryCashManagement from "@/content/workers/treasury-cash-management.json";

/** Every department and worker page, in the catalog's order. Server only: the text is about a megabyte. */
const files: Record<string, unknown> = {
  "business-intelligence": businessIntelligence,
  "customer-service": customerService,
  "document-management": documentManagement,
  "ecommerce": ecommerce,
  "facilities-real-estate": facilitiesRealEstate,
  "field-service": fieldService,
  "finance-accounting": financeAccounting,
  "fleet-management": fleetManagement,
  "hr-human-capital": hrHumanCapital,
  "inventory-warehouse": inventoryWarehouse,
  "it-systems-integration": itSystemsIntegration,
  "legal-compliance-risk": legalComplianceRisk,
  "maintenance-eam": maintenanceEam,
  "manufacturing-production": manufacturingProduction,
  "marketing": marketing,
  "point-of-sale": pointOfSale,
  "procurement-purchasing": procurementPurchasing,
  "project-management": projectManagement,
  "quality-management": qualityManagement,
  "rd-plm": rdPlm,
  "sales-crm": salesCrm,
  "supply-chain-logistics": supplyChainLogistics,
  "treasury-cash-management": treasuryCashManagement,
};

export interface WorkerEntry extends Worker {
  slug: string;
  href: string;
  tint: number;
}
export interface DepartmentEntry extends Omit<Department, "workers"> {
  slug: string;
  href: string;
  workers: WorkerEntry[];
}

export const departments: DepartmentEntry[] = capabilityCatalog.map(({ department }) => {
  const slug = DEPARTMENT_SLUGS[department];
  const href = `/workforce/capabilities/${slug}`;
  // checked against the schema by workers.test.ts
  const d = files[slug] as Department;
  return { ...d, slug, href, workers: d.workers.map((w, i) => ({ ...w, slug: workerSlug(w.name), href: `${href}/${workerSlug(w.name)}`, tint: i })) };
});

const byName = new Map(departments.flatMap((d) => d.workers.map((w) => [w.name, { worker: w, department: d }] as const)));

export const findDepartment = (slug: string) => departments.find((d) => d.slug === slug);
export const findByName = (name: string) => byName.get(name)!;

/** The request page with this worker already on the list. */
export const requestHref = (name?: string) => (name ? `/workforce/request?worker=${encodeURIComponent(name)}` : "/workforce/request");

export const picture = (slug: string, size: "" | "-640" = "") => `/images/workers/${slug}${size}.webp`;
