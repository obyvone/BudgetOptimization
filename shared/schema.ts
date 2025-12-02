import { pgTable, text, serial, integer, boolean, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const assessments = pgTable("assessments", {
  id: serial("id").primaryKey(),
  monthlyBudget: integer("monthly_budget").notNull(),
  housingIntent: text("housing_intent").default("rent"), // "rent" or "buy"
  downPayment: integer("down_payment"), // For buyers
  destination: text("destination").notNull(),
  householdSize: text("household_size").notNull(),
  householdType: text("household_type").notNull(),

  housingPriorities: text("housing_priorities").array().default([]),
  transportMethods: text("transport_methods").array().default([]),
  transportBudget: text("transport_budget").default("0"),
  proximities: text("proximities").array().default([]),
  lifestyle: text("lifestyle").array().default([]),
  additionalNotes: text("additional_notes"),
});

export const neighborhoods = pgTable("neighborhoods", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  province: text("province").notNull(),
  region: text("region"), // halifax, cape-breton, south-shore, annapolis-valley, eastern-shore, northumberland-shore, yarmouth-acadian-shores
  rentCost: integer("rent_cost").notNull(),
  purchasePrice: integer("purchase_price").default(500000), // Average home price
  transportCost: integer("transport_cost").notNull(),
  groceryCost: integer("grocery_cost").notNull(),
  utilityCost: integer("utility_cost").notNull(),
  propertyTax: integer("property_tax").default(4000), // Annual property tax
  homeInsurance: integer("home_insurance").default(1200), // Annual home insurance
  lifestyle: text("lifestyle").notNull(),
  proximities: text("proximities").array().notNull(),
  tags: text("tags").array().notNull(),
  imageUrl: text("image_url"),
  safetyRating: integer("safety_rating").notNull().default(5),
  walkabilityScore: integer("walkability_score").notNull().default(5),
  localBus: text("local_bus").default("No"),
  communityShuttle: text("community_shuttle").default("No"),
  intercityBus: text("intercity_bus").default("No"),
  hospitals: text("hospitals").array().default([]),
  restaurants: text("restaurants").array().default([]),
  universities: text("universities").array().default([]),
  englishSchools: text("english_schools").array().default([]),
  frenchAcadianSchools: text("french_acadian_schools").array().default([]),
  frenchImmersionSchools: text("french_immersion_schools").array().default([]),
  walkInClinics: text("walk_in_clinics").array().default([]),
  groceryStores: text("grocery_stores").array().default([]),
});

export const insertAssessmentSchema = createInsertSchema(assessments).omit({
  id: true,
});

export const insertNeighborhoodSchema = createInsertSchema(neighborhoods).omit({
  id: true,
});

export type Assessment = typeof assessments.$inferSelect;
export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;
export type Neighborhood = typeof neighborhoods.$inferSelect;
export type InsertNeighborhood = z.infer<typeof insertNeighborhoodSchema>;

// Form validation schemas
export const assessmentFormSchema = insertAssessmentSchema.extend({
  monthlyBudget: z.number().min(500, "Budget must be at least $500"),
  housingIntent: z.string().min(1, "Please select housing intent"),
  downPayment: z.number().optional(),
  destination: z.string().min(1, "Please select a destination"),
  householdSize: z.string().min(1, "Please select household size"),
  householdType: z.string().min(1, "Please select household type"),

  transportMethods: z.array(z.string()).min(1, "Please select at least one transport method"),
  transportBudget: z.string().optional(),
  lifestyle: z.array(z.string()).optional(),
});

export type AssessmentFormData = z.infer<typeof assessmentFormSchema>;
