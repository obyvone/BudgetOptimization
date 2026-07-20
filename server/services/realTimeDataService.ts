import { realEstateScraper, groceryScraper, RentalData, GroceryData } from '../scrapers/realEstateScraper';

interface LocationAnalysis {
  location: string;
  rentalRanges: { [bedrooms: number]: { min: number; max: number; avg: number } };
  groceryBudget: number;
  transportCost: number;
  utilityCost: number;
  totalBaseCost: number;
  lastUpdated: Date;
}

interface BudgetAnalysis {
  canAffordRent: boolean;
  canAffordMortgage: boolean;
  availableBedroomOptions: number[];
  remainingBudget: number;
  warnings: string[];
  recommendations: string[];
  breakdown: {
    housing: number;
    groceries: number;
    transport: number;
    utilities: number;
    miscellaneous: number;
  };
}

class RealTimeDataService {
  private dataCache: Map<string, LocationAnalysis> = new Map();
  private cacheExpiry = 24 * 60 * 60 * 1000; // 24 hours

  async getLocationAnalysis(location: string): Promise<LocationAnalysis> {
    const cacheKey = location.toLowerCase();
    const cached = this.dataCache.get(cacheKey);
    
    if (cached && (Date.now() - cached.lastUpdated.getTime()) < this.cacheExpiry) {
      return cached;
    }

    console.log(`Fetching real-time data for ${location}...`);
    
    try {
      // Fetch rental data
      const rentalData = await realEstateScraper.getLocationRentals(location);
      const rentalRanges = realEstateScraper.calculateRentalRanges(rentalData);
      
      // Fetch grocery data
      const groceryData = await groceryScraper.scrapeNoFrillsFlyer();
      
      // Estimate transport and utility costs based on location
      const transportCost = this.estimateTransportCost(location);
      const utilityCost = this.estimateUtilityCost();
      
      const analysis: LocationAnalysis = {
        location,
        rentalRanges,
        groceryBudget: groceryData.averageMonthlySpend,
        transportCost,
        utilityCost,
        totalBaseCost: (rentalRanges[1]?.avg || 1000) + groceryData.averageMonthlySpend + transportCost + utilityCost,
        lastUpdated: new Date()
      };

      this.dataCache.set(cacheKey, analysis);
      return analysis;
    } catch (error) {
      console.error(`Error fetching data for ${location}:`, error);
      
      // Return fallback data
      return {
        location,
        rentalRanges: {
          0: { min: 700, max: 1100, avg: 900 },
          1: { min: 900, max: 1400, avg: 1150 },
          2: { min: 1200, max: 1800, avg: 1500 },
          3: { min: 1600, max: 2400, avg: 2000 }
        },
        groceryBudget: 300,
        transportCost: 150,
        utilityCost: 120,
        totalBaseCost: 1720,
        lastUpdated: new Date()
      };
    }
  }

  async analyzeBudget(
    monthlyBudget: number, 
    location: string, 
    householdSize: string,
    housingIntent: 'rent' | 'buy',
    downPayment?: number
  ): Promise<BudgetAnalysis> {
    const locationData = await this.getLocationAnalysis(location);
    
    // Determine needed bedrooms based on household size
    const neededBedrooms = this.calculateNeededBedrooms(householdSize);
    
    // Calculate housing options
    const availableOptions = this.getAffordableHousingOptions(
      monthlyBudget, 
      locationData, 
      housingIntent,
      downPayment
    );
    
    // Calculate remaining budget after essentials
    const essentialCosts = locationData.groceryBudget + locationData.transportCost + locationData.utilityCost;
    const miscellaneousCost = Math.round(monthlyBudget * 0.15); // 15% buffer
    
    const warnings: string[] = [];
    const recommendations: string[] = [];
    
    // Housing affordability analysis
    const canAffordRent = availableOptions.rent.length > 0;
    const canAffordMortgage = availableOptions.mortgage.length > 0;
    
    if (!canAffordRent && !canAffordMortgage) {
      warnings.push(`Your budget of $${monthlyBudget.toLocaleString()} may be tight for housing options in ${location}`);
      recommendations.push('Consider looking at smaller units or neighborhoods with lower housing costs');
    } else if (canAffordRent || canAffordMortgage) {
      // If we have affordable options, provide positive feedback
      if (housingIntent === 'rent' && canAffordRent) {
        recommendations.push(`Good news! Your budget of $${monthlyBudget.toLocaleString()} can accommodate rental options in ${location}`);
      } else if (housingIntent === 'buy' && canAffordMortgage) {
        recommendations.push(`Your budget of $${monthlyBudget.toLocaleString()} can support homeownership in ${location}`);
      }
    }
    
    // Find best housing option - always show a realistic estimate
    let selectedHousingCost = 0;
    if (housingIntent === 'rent' && canAffordRent) {
      selectedHousingCost = availableOptions.rent[0];
    } else if (housingIntent === 'buy' && canAffordMortgage) {
      selectedHousingCost = availableOptions.mortgage[0];
    } else if (canAffordRent) {
      selectedHousingCost = availableOptions.rent[0];
      recommendations.push('Consider renting as buying may not be affordable with your current budget');
    } else {
      // Even if nothing is "affordable", show the cheapest option for realistic breakdown
      if (housingIntent === 'rent') {
        selectedHousingCost = locationData.rentalRanges[0]?.avg || locationData.rentalRanges[1]?.avg || 1000;
      } else {
        // For buying, estimate based on cheapest rental * 20 for property value
        const cheapestRental = locationData.rentalRanges[0]?.avg || locationData.rentalRanges[1]?.avg || 1000;
        const estimatedPropertyValue = cheapestRental * 20;
        selectedHousingCost = this.calculateMortgagePayment(estimatedPropertyValue, downPayment || 0);
      }
    }
    
    const remainingBudget = monthlyBudget - selectedHousingCost - essentialCosts - miscellaneousCost;
    
    // Budget warnings and recommendations
    if (remainingBudget < 0) {
      warnings.push(`You'll be $${Math.abs(remainingBudget).toLocaleString()} over budget each month`);
    } else if (remainingBudget < 100) {
      warnings.push('Your budget will be very tight with minimal emergency funds');
    } else if (remainingBudget > 500) {
      recommendations.push('You have room in your budget to consider higher-quality housing or save for emergencies');
    }
    
    // Bedroom recommendations
    const availableBedroomOptions = Object.keys(locationData.rentalRanges)
      .map(Number)
      .filter(bedrooms => {
        const cost = locationData.rentalRanges[bedrooms]?.avg || 0;
        return cost + essentialCosts + miscellaneousCost <= monthlyBudget;
      });
    
    if (availableBedroomOptions.length > 0) {
      const maxAffordableBedrooms = Math.max(...availableBedroomOptions);
      if (neededBedrooms > maxAffordableBedrooms) {
        warnings.push(`You need ${neededBedrooms} bedrooms but can only afford up to ${maxAffordableBedrooms} bedrooms`);
      }
    } else {
      // No affordable bedroom options
      warnings.push(`Your current budget may not cover housing costs in ${location}. Consider increasing your budget or looking at more affordable areas.`);
    }

    return {
      canAffordRent,
      canAffordMortgage,
      availableBedroomOptions,
      remainingBudget,
      warnings,
      recommendations,
      breakdown: {
        housing: selectedHousingCost,
        groceries: locationData.groceryBudget,
        transport: locationData.transportCost,
        utilities: locationData.utilityCost,
        miscellaneous: miscellaneousCost
      }
    };
  }

  private getAffordableHousingOptions(
    budget: number, 
    locationData: LocationAnalysis, 
    intent: 'rent' | 'buy',
    downPayment?: number
  ): { rent: number[], mortgage: number[] } {
    const essentials = locationData.groceryBudget + locationData.transportCost + locationData.utilityCost;
    const misc = Math.round(budget * 0.15); // 15% buffer for miscellaneous
    const availableForHousing = budget - essentials - misc;
    
    console.log(`Budget Analysis: Budget=$${budget}, Essentials=$${essentials}, Misc=$${misc}, Available for Housing=$${availableForHousing}`);
    
    const rentOptions: number[] = [];
    const mortgageOptions: number[] = [];
    
    Object.entries(locationData.rentalRanges).forEach(([bedrooms, range]) => {
      console.log(`Checking ${bedrooms} bedroom: avg rent $${range.avg} vs available $${availableForHousing}`);
      
      // Rent options - be more lenient, allow up to 110% of available housing budget
      if (range.avg <= availableForHousing * 1.1) {
        rentOptions.push(range.avg);
        console.log(`✓ ${bedrooms} bedroom rental affordable at $${range.avg}`);
      } else {
        console.log(`✗ ${bedrooms} bedroom rental too expensive: $${range.avg} vs available $${availableForHousing}`);
      }
      
      // Mortgage options (simplified calculation)
      if (intent === 'buy' && downPayment) {
        const estimatedPropertyValue = range.avg * 20; // Assume rent * 20 = property value
        const estimatedMortgage = this.calculateMortgagePayment(estimatedPropertyValue, downPayment);
        console.log(`Checking ${bedrooms} bedroom purchase: mortgage $${estimatedMortgage} vs available $${availableForHousing}`);
        
        if (estimatedMortgage <= availableForHousing * 1.1) {
          mortgageOptions.push(estimatedMortgage);
          console.log(`✓ ${bedrooms} bedroom purchase affordable at $${estimatedMortgage}/month`);
        }
      }
    });
    
    console.log(`Affordable options: Rent=[${rentOptions.join(', ')}], Mortgage=[${mortgageOptions.join(', ')}]`);
    
    return {
      rent: rentOptions.sort((a, b) => a - b),
      mortgage: mortgageOptions.sort((a, b) => a - b)
    };
  }

  private calculateMortgagePayment(propertyValue: number, downPayment: number): number {
    const loanAmount = propertyValue - downPayment;
    const monthlyRate = 0.055 / 12; // 5.5% annual rate
    const numPayments = 25 * 12; // 25 years
    
    if (loanAmount <= 0) return 0;
    
    const monthlyPayment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / 
                          (Math.pow(1 + monthlyRate, numPayments) - 1);
    
    // Add property tax and insurance estimates
    const propertyTax = (propertyValue * 0.012) / 12; // 1.2% annually
    const insurance = 100; // $100/month estimate
    
    return Math.round(monthlyPayment + propertyTax + insurance);
  }

  private calculateNeededBedrooms(householdSize: string): number {
    switch (householdSize) {
      case '1': return 1;
      case '2': return 1;
      case '3-4': return 2;
      case '5+': return 3;
      default: return 1;
    }
  }

  private estimateTransportCost(location: string): number {
    const loc = location.toLowerCase();
    if (loc.includes('halifax') || loc.includes('dartmouth')) {
      return 120; // Good public transit
    } else if (loc.includes('sydney') || loc.includes('cape breton')) {
      return 180; // Limited public transit
    } else {
      return 200; // Rural, likely need car
    }
  }

  private estimateUtilityCost(): number {
    return 120; // Average utilities for Nova Scotia
  }

  getDetailedAdvice(analysis: BudgetAnalysis, location: string): string[] {
    const advice: string[] = [];
    
    if (analysis.warnings.length > 0) {
      advice.push('⚠️ Budget Concerns:');
      analysis.warnings.forEach(warning => advice.push(`• ${warning}`));
    }
    
    if (analysis.recommendations.length > 0) {
      advice.push('💡 Recommendations:');
      analysis.recommendations.forEach(rec => advice.push(`• ${rec}`));
    }
    
    if (analysis.remainingBudget > 0) {
      advice.push(`💰 You'll have $${analysis.remainingBudget.toLocaleString()} remaining each month for savings and discretionary spending.`);
    }
    
    return advice;
  }
}

export const realTimeDataService = new RealTimeDataService();
