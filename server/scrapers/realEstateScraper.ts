import axios from 'axios';
import * as cheerio from 'cheerio';

export interface RentalData {
  location: string;
  bedrooms: number;
  price: number;
  type: 'rent' | 'sale';
  source: string;
}

export interface GroceryData {
  category: string;
  averageMonthlySpend: number;
  items: { name: string; price: number }[];
  source: string;
}

class RealEstateScraper {
  private readonly delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  async scrapeKijijiRentals(location: string): Promise<RentalData[]> {
    try {
      const searchUrl = `https://www.kijiji.ca/b-apartments-condos/nova-scotia/${encodeURIComponent(location)}/c37l9002`;
      
      const response = await axios.get(searchUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });

      const $ = cheerio.load(response.data);
      const rentals: RentalData[] = [];

      $('.search-item').each((_, element) => {
        const $el = $(element);
        const priceText = $el.find('.price').text().trim();
        const titleText = $el.find('.title').text().trim().toLowerCase();
        
        // Extract price
        const priceMatch = priceText.match(/\$?([\d,]+)/);
        if (!priceMatch) return;
        
        const price = parseInt(priceMatch[1].replace(/,/g, ''));
        if (price < 300 || price > 5000) return; // Filter unrealistic prices
        
        // Extract bedroom count
        let bedrooms = 1;
        if (titleText.includes('2 bed') || titleText.includes('2-bed')) bedrooms = 2;
        else if (titleText.includes('3 bed') || titleText.includes('3-bed')) bedrooms = 3;
        else if (titleText.includes('4 bed') || titleText.includes('4-bed')) bedrooms = 4;
        else if (titleText.includes('studio') || titleText.includes('bachelor')) bedrooms = 0;

        rentals.push({
          location,
          bedrooms,
          price,
          type: 'rent',
          source: 'kijiji'
        });
      });

      await this.delay(1000); // Be respectful with requests
      return rentals.slice(0, 20); // Limit results
    } catch (error) {
      console.error('Error scraping Kijiji:', error);
      return [];
    }
  }

  async scrapeRentalsCA(location: string): Promise<RentalData[]> {
    try {
      const searchUrl = `https://www.rentals.ca/nova-scotia/${encodeURIComponent(location.toLowerCase())}`;
      
      const response = await axios.get(searchUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      const $ = cheerio.load(response.data);
      const rentals: RentalData[] = [];

      $('.listing-card, .property-card').each((_, element) => {
        const $el = $(element);
        const priceText = $el.find('.price, .rent-price').text().trim();
        const detailsText = $el.find('.details, .property-details').text().toLowerCase();
        
        const priceMatch = priceText.match(/\$?([\d,]+)/);
        if (!priceMatch) return;
        
        const price = parseInt(priceMatch[1].replace(/,/g, ''));
        if (price < 300 || price > 5000) return;
        
        let bedrooms = 1;
        if (detailsText.includes('2 bed')) bedrooms = 2;
        else if (detailsText.includes('3 bed')) bedrooms = 3;
        else if (detailsText.includes('4 bed')) bedrooms = 4;
        else if (detailsText.includes('studio') || detailsText.includes('bachelor')) bedrooms = 0;

        rentals.push({
          location,
          bedrooms,
          price,
          type: 'rent',
          source: 'rentals.ca'
        });
      });

      await this.delay(1000);
      return rentals.slice(0, 15);
    } catch (error) {
      console.error('Error scraping Rentals.ca:', error);
      return [];
    }
  }

  async getLocationRentals(location: string): Promise<RentalData[]> {
    const [kijijiData, rentalsData] = await Promise.all([
      this.scrapeKijijiRentals(location),
      this.scrapeRentalsCA(location)
    ]);

    return [...kijijiData, ...rentalsData];
  }

  calculateRentalRanges(data: RentalData[]): { [bedrooms: number]: { min: number; max: number; avg: number } } {
    const ranges: { [bedrooms: number]: { min: number; max: number; avg: number } } = {};

    // Group by bedroom count
    const grouped = data.reduce((acc, rental) => {
      if (!acc[rental.bedrooms]) acc[rental.bedrooms] = [];
      acc[rental.bedrooms].push(rental.price);
      return acc;
    }, {} as { [bedrooms: number]: number[] });

    // Calculate ranges for each bedroom count
    Object.entries(grouped).forEach(([bedrooms, prices]) => {
      const bedroomCount = parseInt(bedrooms);
      prices.sort((a, b) => a - b);
      
      ranges[bedroomCount] = {
        min: prices[0],
        max: prices[prices.length - 1],
        avg: Math.round(prices.reduce((sum, price) => sum + price, 0) / prices.length)
      };
    });

    return ranges;
  }
}

class GroceryScraper {
  private readonly delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  async scrapeNoFrillsFlyer(): Promise<GroceryData> {
    try {
      const flyerUrl = 'https://www.circulars.ca/nofrills/?region=NS';
      
      const response = await axios.get(flyerUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      const $ = cheerio.load(response.data);
      const items: { name: string; price: number }[] = [];

      // Extract items and prices from the flyer
      $('.flyer-item, .product-item, .deal-item').each((_, element) => {
        const $el = $(element);
        const itemName = $el.find('.item-name, .product-name').text().trim();
        const priceText = $el.find('.price, .item-price').text().trim();
        
        const priceMatch = priceText.match(/\$?([\d.]+)/);
        if (priceMatch && itemName) {
          const price = parseFloat(priceMatch[1]);
          if (price > 0 && price < 100) { // Filter reasonable grocery prices
            items.push({
              name: itemName,
              price
            });
          }
        }
      });

      // Calculate average monthly spend based on typical grocery categories
      const averageMonthlySpend = this.calculateMonthlyGroceryBudget(items);

      await this.delay(1000);
      
      return {
        category: 'groceries',
        averageMonthlySpend,
        items: items.slice(0, 50), // Limit items
        source: 'No Frills (Nova Scotia)'
      };
    } catch (error) {
      console.error('Error scraping No Frills flyer:', error);
      return {
        category: 'groceries',
        averageMonthlySpend: 300, // Fallback average
        items: [],
        source: 'No Frills (estimate)'
      };
    }
  }

  private calculateMonthlyGroceryBudget(items: { name: string; price: number }[]): number {
    if (items.length === 0) return 300;

    // Categorize items and estimate monthly quantities
    const categories = {
      meat: { multiplier: 4, items: items.filter(item => 
        item.name.toLowerCase().includes('chicken') || 
        item.name.toLowerCase().includes('beef') || 
        item.name.toLowerCase().includes('pork')
      )},
      dairy: { multiplier: 4, items: items.filter(item => 
        item.name.toLowerCase().includes('milk') || 
        item.name.toLowerCase().includes('cheese') || 
        item.name.toLowerCase().includes('butter')
      )},
      produce: { multiplier: 2, items: items.filter(item => 
        item.name.toLowerCase().includes('apple') || 
        item.name.toLowerCase().includes('banana') || 
        item.name.toLowerCase().includes('potato')
      )},
      pantry: { multiplier: 1, items: items.filter(item => 
        item.name.toLowerCase().includes('bread') || 
        item.name.toLowerCase().includes('rice') || 
        item.name.toLowerCase().includes('pasta')
      )}
    };

    let monthlyTotal = 0;

    Object.values(categories).forEach(category => {
      if (category.items.length > 0) {
        const avgPrice = category.items.reduce((sum, item) => sum + item.price, 0) / category.items.length;
        monthlyTotal += avgPrice * category.multiplier;
      }
    });

    // Add base amount for unlisted essentials
    monthlyTotal += 150;

    return Math.round(monthlyTotal);
  }
}

export const realEstateScraper = new RealEstateScraper();
export const groceryScraper = new GroceryScraper();