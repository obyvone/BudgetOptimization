import { assessments, neighborhoods, type Assessment, type InsertAssessment, type Neighborhood, type InsertNeighborhood } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  createAssessment(assessment: InsertAssessment): Promise<Assessment>;
  getNeighborhoods(): Promise<Neighborhood[]>;
  getNeighborhoodsByProvince(province: string): Promise<Neighborhood[]>;
  getNeighborhoodsByRegion(region: string): Promise<Neighborhood[]>;
}

export class DatabaseStorage implements IStorage {
  async createAssessment(assessment: InsertAssessment): Promise<Assessment> {
    const [result] = await db
      .insert(assessments)
      .values(assessment)
      .returning();
    return result;
  }

  async getNeighborhoods(): Promise<Neighborhood[]> {
    return await db.select().from(neighborhoods);
  }

  async getNeighborhoodsByProvince(province: string): Promise<Neighborhood[]> {
    return await db
      .select()
      .from(neighborhoods)
      .where(eq(neighborhoods.province, province));
  }

  async getNeighborhoodsByRegion(region: string): Promise<Neighborhood[]> {
    return await db
      .select()
      .from(neighborhoods)
      .where(eq(neighborhoods.region, region));
  }
}

export const storage = new DatabaseStorage();
