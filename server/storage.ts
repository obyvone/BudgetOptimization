import { assessments, neighborhoods, type Assessment, type InsertAssessment, type Neighborhood, type InsertNeighborhood } from "@shared/schema";

export interface IStorage {
  createAssessment(assessment: InsertAssessment): Promise<Assessment>;
  getNeighborhoods(): Promise<Neighborhood[]>;
  getNeighborhoodsByProvince(province: string): Promise<Neighborhood[]>;
}

export class MemStorage implements IStorage {
  private assessments: Map<number, Assessment>;
  private neighborhoods: Map<number, Neighborhood>;
  private currentAssessmentId: number;
  private currentNeighborhoodId: number;

  constructor() {
    this.assessments = new Map();
    this.neighborhoods = new Map();
    this.currentAssessmentId = 1;
    this.currentNeighborhoodId = 1;
    
    // Initialize with mock neighborhood data
    this.initializeNeighborhoods();
  }

  private initializeNeighborhoods() {
    const mockNeighborhoods: InsertNeighborhood[] = [
      {
        name: "Downtown East",
        description: "Vibrant neighborhood with excellent public transit, diverse dining, and affordable housing options perfect for young professionals.",
        province: "ontario",
        rentCost: 1650,
        transportCost: 120,
        groceryCost: 280,
        utilityCost: 130,
        lifestyle: "urban",
        proximities: ["downtown", "shopping", "cultural"],
        tags: ["Walkable", "Great Transit", "Diverse"],
        imageUrl: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6",
        safetyRating: 4,
        walkabilityScore: 5,
      },
      {
        name: "Riverside Gardens",
        description: "Family-friendly suburb with parks, good schools, and lower housing costs. Perfect for those seeking a quieter lifestyle.",
        province: "ontario",
        rentCost: 1350,
        transportCost: 280,
        groceryCost: 220,
        utilityCost: 100,
        lifestyle: "suburban",
        proximities: ["parks", "shopping"],
        tags: ["Family Friendly", "Parks Nearby", "Affordable"],
        imageUrl: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2",
        safetyRating: 5,
        walkabilityScore: 3,
      },
      {
        name: "University Heights",
        description: "Close to major universities and colleges. Great for students and young professionals with a vibrant social scene.",
        province: "ontario",
        rentCost: 1500,
        transportCost: 90,
        groceryCost: 320,
        utilityCost: 140,
        lifestyle: "urban",
        proximities: ["universities", "downtown", "cultural"],
        tags: ["Student Hub", "Near Campus", "Nightlife"],
        imageUrl: "https://images.unsplash.com/photo-1486325212027-8081e485255e",
        safetyRating: 4,
        walkabilityScore: 4,
      },
      {
        name: "Westside Commons",
        description: "Modern mixed-use development with shopping, dining, and entertainment all within walking distance.",
        province: "bc",
        rentCost: 1800,
        transportCost: 150,
        groceryCost: 300,
        utilityCost: 120,
        lifestyle: "urban",
        proximities: ["shopping", "downtown"],
        tags: ["Modern", "Mixed-Use", "Convenient"],
        imageUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2",
        safetyRating: 5,
        walkabilityScore: 5,
      },
      {
        name: "Maple Ridge",
        description: "Quiet residential area with excellent schools and family amenities. Great value for larger households.",
        province: "bc",
        rentCost: 1400,
        transportCost: 200,
        groceryCost: 250,
        utilityCost: 110,
        lifestyle: "suburban",
        proximities: ["parks"],
        tags: ["Quiet", "Schools", "Family Oriented"],
        imageUrl: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2",
        safetyRating: 5,
        walkabilityScore: 2,
      },
    ];

    mockNeighborhoods.forEach(neighborhood => {
      this.createNeighborhood(neighborhood);
    });
  }

  private createNeighborhood(neighborhood: InsertNeighborhood): Neighborhood {
    const id = this.currentNeighborhoodId++;
    const newNeighborhood: Neighborhood = { 
      id,
      name: neighborhood.name,
      description: neighborhood.description,
      province: neighborhood.province,
      rentCost: neighborhood.rentCost,
      transportCost: neighborhood.transportCost,
      groceryCost: neighborhood.groceryCost,
      utilityCost: neighborhood.utilityCost,
      lifestyle: neighborhood.lifestyle,
      proximities: neighborhood.proximities,
      tags: neighborhood.tags,
      imageUrl: neighborhood.imageUrl || null,
      safetyRating: neighborhood.safetyRating || 5,
      walkabilityScore: neighborhood.walkabilityScore || 5
    };
    this.neighborhoods.set(id, newNeighborhood);
    return newNeighborhood;
  }

  async createAssessment(assessment: InsertAssessment): Promise<Assessment> {
    const id = this.currentAssessmentId++;
    const newAssessment: Assessment = { 
      ...assessment, 
      id,
      additionalNotes: assessment.additionalNotes || null
    };
    this.assessments.set(id, newAssessment);
    return newAssessment;
  }

  async getNeighborhoods(): Promise<Neighborhood[]> {
    return Array.from(this.neighborhoods.values());
  }

  async getNeighborhoodsByProvince(province: string): Promise<Neighborhood[]> {
    return Array.from(this.neighborhoods.values()).filter(n => n.province === province);
  }
}

export const storage = new MemStorage();
