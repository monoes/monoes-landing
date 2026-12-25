const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** "AP Automation Agent" -> "ap-automation" */
export const workerSlug = (name: string) => slugify(name.replace(/ Agent$/, ""));

export const DEPARTMENT_SLUGS: Record<string, string> = {
  "Finance & Accounting": "finance-accounting",
  "Treasury & Cash Management": "treasury-cash-management",
  "Sales & CRM": "sales-crm",
  Marketing: "marketing",
  "Procurement & Purchasing": "procurement-purchasing",
  "Inventory & Warehouse Management": "inventory-warehouse",
  "Supply Chain & Logistics": "supply-chain-logistics",
  "Manufacturing / Production": "manufacturing-production",
  "Quality Management": "quality-management",
  "Maintenance / EAM": "maintenance-eam",
  "HR / Human Capital Management": "hr-human-capital",
  "Project Management": "project-management",
  "Field Service Management": "field-service",
  "Customer Service & Helpdesk": "customer-service",
  "Point of Sale / POS": "point-of-sale",
  eCommerce: "ecommerce",
  "Document Management": "document-management",
  "Legal, Compliance & Risk": "legal-compliance-risk",
  "Business Intelligence & Reporting": "business-intelligence",
  "IT & Systems Integration": "it-systems-integration",
  "R&D / PLM": "rd-plm",
  "Fleet Management": "fleet-management",
  "Facilities/Real Estate Management": "facilities-real-estate",
};
