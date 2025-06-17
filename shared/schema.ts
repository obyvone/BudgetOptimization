import { pgTable, text, serial, integer, boolean, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const assessments = pgTable("assessments", {
  id: serial("id").primaryKey(),
  monthlyBudget: integer("monthly_budget").notNull(),
  destination: text("destination").notNull(),
  householdSize: text("household_size").notNull(),
  householdType: text("household_type").notNull(),
  accommodationType: text("accommodation_type").notNull(),
  housingPriorities: json("housing_priorities").$type<string[]>().notNull().default([]),
  transportMethod: text("transport_method").notNull(),
  transportBudget: text("transport_budget").notNull(),
  proximities: json("proximities").$type<string[]>().notNull().default([]),
  lifestyle: text("lifestyle").notNull(),
  additionalNotes: text("additional_notes"),
});

export const neighborhoods = pgTable("neighborhoods", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  province: text("province").notNull(),
  rentCost: integer("rent_cost").notNull(),
  transportCost: integer("transport_cost").notNull(),
  groceryCost: integer("grocery_cost").notNull(),
  utilityCost: integer("utility_cost").notNull(),
  lifestyle: text("lifestyle").notNull(),
  proximities: json("proximities").$type<string[]>().notNull().default([]),
  tags: json("tags").$type<string[]>().notNull().default([]),
  imageUrl: text("image_url"),
  safetyRating: integer("safety_rating").notNull().default(5),
  walkabilityScore: integer("walkability_score").notNull().default(5),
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
  destination: z.string().min(1, "Please select a destination"),
  householdSize: z.string().min(1, "Please select household size"),
  householdType: z.string().min(1, "Please select household type"),
  accommodationType: z.string().min(1, "Please select accommodation type"),
  transportMethod: z.string().min(1, "Please select transport method"),
  transportBudget: z.string().min(1, "Please select transport budget"),
  lifestyle: z.string().min(1, "Please select lifestyle preference"),
});

export type AssessmentFormData = z.infer<typeof assessmentFormSchema>;
