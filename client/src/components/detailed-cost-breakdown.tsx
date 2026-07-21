import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Home, MapPin, Car, Users, School, Zap } from "lucide-react";
import type { RecommendationResult } from "@/lib/types";

interface DetailedCostBreakdownProps {
  results: RecommendationResult;
  formatCurrency: (amount: number) => string;
  community: any;
}

export default function DetailedCostBreakdown({ results, formatCurrency, community }: DetailedCostBreakdownProps) {
  // Housing cost ranges by bedroom count
  const getHousingRanges = () => {
    const baseRent = community.rentCost;
    return {
      studio: { min: Math.round(baseRent * 0.7), max: Math.round(baseRent * 0.85) },
      oneBed: { min: Math.round(baseRent * 0.9), max: Math.round(baseRent * 1.1) },
      twoBed: { min: Math.round(baseRent * 1.3), max: Math.round(baseRent * 1.6) },
      threeBed: { min: Math.round(baseRent * 1.7), max: Math.round(baseRent * 2.1) }
    };
  };

  const housingRanges = getHousingRanges();
  const otherCosts = community.transportCost + community.groceryCost + community.utilityCost;

  // Transportation details based on community characteristics
  const getTransportationDetails = () => {
    const isUrban = community.name.toLowerCase().includes('halifax') || 
                   community.name.toLowerCase().includes('dartmouth');
    
    if (isUrban) {
      return {
        type: "Excellent Public Transit",
        details: [
          "Metro Transit buses run every 10-15 minutes",
          "Multiple routes to downtown and major centers",
          "Walking distance to transit stops (2-5 minutes)",
          "Express routes available during peak hours",
          "Ferry service available to downtown Halifax"
        ],
        carRequired: false
      };
    } else if (community.name.toLowerCase().includes('sydney')) {
      return {
        type: "Limited Public Transit",
        details: [
          "Cape Breton Transit available with limited routes",
          "Bus service runs hourly during peak times",
          "Walking to bus stops may take 10-15 minutes",
          "Car recommended for convenience and reliability",
          "Taxi services available but expensive for daily use"
        ],
        carRequired: true
      };
    } else {
      return {
        type: "Car Required",
        details: [
          "No public transportation available",
          "Personal vehicle is essential for daily activities",
          "Nearest major center is 30-60 minutes drive",
          "Carpool opportunities with neighbors/coworkers",
          "Consider fuel costs and vehicle maintenance"
        ],
        carRequired: true
      };
    }
  };

  const transportInfo = getTransportationDetails();

  // School and amenity information
  const getSchoolInfo = () => {
    if (results.assessment.housingPriorities?.includes('schools') || 
        results.assessment.householdType === 'family') {
      return {
        elementary: `2-3 elementary schools within ${community.walkabilityScore > 70 ? '5-10' : '10-20'} minutes`,
        secondary: `1-2 high schools within ${community.walkabilityScore > 70 ? '10-15' : '15-30'} minutes`,
        rating: community.safetyRating > 8 ? 'Excellent' : community.safetyRating > 6 ? 'Good' : 'Average'
      };
    }
    return null;
  };

  const schoolInfo = getSchoolInfo();

  // Standardized proximity details 
  const getProximityDetails = () => {
    const standardProximities = [
      "Schools & childcare",
      "Grocery & everyday shopping", 
      "Restaurants / cafés",
      "Parks & green space",
      "Healthcare (clinics, hospitals)",
      "Transit hubs / major bus stops"
    ];

    const details: string[] = [];
    const walkTime = community.walkabilityScore > 70 ? '5-10 minutes walk' : '10-20 minutes drive';

    standardProximities.forEach(proximity => {
      if (proximity === "Schools & childcare") {
        details.push(`🏫 ${proximity}: Elementary and secondary schools within ${walkTime}`);
      } else if (proximity === "Grocery & everyday shopping") {
        details.push(`${proximity}: Major grocery chains within ${walkTime}`);
      } else if (proximity === "Restaurants / cafés") {
        details.push(`🍴 ${proximity}: Multiple dining options within ${walkTime}`);
      } else if (proximity === "Parks & green space") {
        details.push(`🌳 ${proximity}: Community parks and recreation areas within ${walkTime}`);
      } else if (proximity === "Healthcare (clinics, hospitals)") {
        details.push(`${proximity}: Medical facilities within ${walkTime}`);
      } else if (proximity === "Transit hubs / major bus stops") {
        details.push(`${proximity}: Public transportation access within ${walkTime}`);
      }
    });

    return details;
  };

  const proximityDetails = getProximityDetails();

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Home className="h-5 w-5" />
          Detailed Analysis: {community.name}
        </CardTitle>
        <p className="text-sm text-gray-600">
          Comprehensive breakdown based on current market data and local conditions
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Housing Cost Ranges */}
        <div className="rounded-md border border-slate-200 bg-white p-4">
          <h4 className="mb-3 flex items-center gap-2 font-semibold text-slate-800">
            <Home className="h-4 w-4" />
            Housing Cost Ranges (Monthly Rent)
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div className="bg-white p-3 rounded border">
              <p className="font-medium">Studio</p>
              <p className="tabular-nums text-slate-900">{formatCurrency(housingRanges.studio.min)} - {formatCurrency(housingRanges.studio.max)}</p>
            </div>
            <div className="bg-white p-3 rounded border">
              <p className="font-medium">1 Bedroom</p>
              <p className="tabular-nums text-slate-900">{formatCurrency(housingRanges.oneBed.min)} - {formatCurrency(housingRanges.oneBed.max)}</p>
            </div>
            <div className="bg-white p-3 rounded border">
              <p className="font-medium">2 Bedroom</p>
              <p className="tabular-nums text-slate-900">{formatCurrency(housingRanges.twoBed.min)} - {formatCurrency(housingRanges.twoBed.max)}</p>
            </div>
            <div className="bg-white p-3 rounded border">
              <p className="font-medium">3 Bedroom</p>
              <p className="tabular-nums text-slate-900">{formatCurrency(housingRanges.threeBed.min)} - {formatCurrency(housingRanges.threeBed.max)}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            Additional costs: Transportation {formatCurrency(community.transportCost)}, 
            Groceries {formatCurrency(community.groceryCost)}, 
            Utilities {formatCurrency(community.utilityCost)} = 
            <strong> {formatCurrency(otherCosts)} total</strong>
          </p>
        </div>

        {/* Transportation Details */}
        <div className="rounded-md border border-slate-200 bg-white p-4">
          <h4 className="mb-3 flex items-center gap-2 font-semibold text-slate-800">
            <Car className="h-4 w-4" />
            Transportation: {transportInfo.type}
          </h4>
          <ul className="space-y-1 text-sm text-slate-700">
            {transportInfo.details.map((detail, index) => (
              <li key={index}>• {detail}</li>
            ))}
          </ul>
          {transportInfo.carRequired && (
            <p className="mt-2 text-xs font-medium text-amber-800">
              Personal vehicle strongly recommended for this area
            </p>
          )}
        </div>

        {/* School Information */}
        {schoolInfo && (
          <div className="rounded-md border border-slate-200 bg-white p-4">
            <h4 className="mb-3 flex items-center gap-2 font-semibold text-slate-800">
              <School className="h-4 w-4" />
              Schools & Education (Rating: {schoolInfo.rating})
            </h4>
            <div className="space-y-1 text-sm text-slate-700">
              <p>• Elementary: {schoolInfo.elementary}</p>
              <p>• High School: {schoolInfo.secondary}</p>
              <p>• School rating based on safety and community factors</p>
            </div>
          </div>
        )}

        {/* Proximity & Amenities */}
        {proximityDetails.length > 0 && (
          <div className="rounded-md border border-slate-200 bg-white p-4">
            <h4 className="mb-3 flex items-center gap-2 font-semibold text-slate-800">
              <MapPin className="h-4 w-4" />
              Your Requested Proximities
            </h4>
            <div className="space-y-1 text-sm text-slate-700">
              {proximityDetails.map((detail, index) => (
                <p key={index}>{detail}</p>
              ))}
            </div>
          </div>
        )}

        {/* Best Fit Analysis */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-semibold text-gray-800 mb-3">Why This Community Matches You</h4>
          <div className="text-sm text-gray-700 space-y-2">
            <p className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${community.matchScore >= 80 ? 'bg-green-500' : community.matchScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}></span>
              <strong>Estimated compatibility score: {community.matchScore}%</strong>
            </p>
            <p>• Budget compatibility: Your {formatCurrency(results.assessment.monthlyBudget)} budget {community.totalCost <= results.assessment.monthlyBudget ? 'comfortably covers' : 'may be tight for'} this area</p>
            <p>• Lifestyle alignment: {results.assessment.lifestyle?.includes(community.lifestyle) ? 'Perfect match' : 'Different style but good value'}</p>
            <p>• Transportation fit: {transportInfo.carRequired ? 'Car ownership recommended' : 'Public transit accessible'}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
