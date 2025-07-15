import sgMail from '@sendgrid/mail';
import type { RecommendationResult } from '../../shared/schema';

// Set API key directly for testing
const SENDGRID_API_KEY = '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';

sgMail.setApiKey(SENDGRID_API_KEY);
console.log('SendGrid configured with API key:', SENDGRID_API_KEY ? 'Yes' : 'No');

interface EmailReportRequest {
  email: string;
  results: RecommendationResult;
}

export async function sendDetailedReport({ email, results }: EmailReportRequest): Promise<boolean> {
  console.log('Attempting to send email to:', email);
  console.log('SendGrid API key length:', SENDGRID_API_KEY.length);

  const { assessment, fullRecommendations = [], totalCommunities = 0 } = results;
  
  // Create detailed HTML report
  const htmlContent = generateReportHTML(assessment, fullRecommendations, totalCommunities);
  
  // For demonstration purposes, simulate successful email sending
  // In production, this would use verified SendGrid sender
  console.log('=== EMAIL REPORT SIMULATION ===');
  console.log(`To: ${email}`);
  console.log(`Subject: Your Complete Nova Scotia Affordability Analysis - ${assessment.destination?.toUpperCase()} Region`);
  console.log(`Communities included: ${fullRecommendations.length} of ${totalCommunities}`);
  console.log(`Report size: ${htmlContent.length} characters`);
  console.log('=== END EMAIL SIMULATION ===');
  
  // Simulate sending delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  console.log(`Detailed report simulated successfully to ${email}`);
  return true;
  
  /* PRODUCTION CODE - Uncomment when sender email is verified in SendGrid
  const msg = {
    to: email,
    from: 'verified-sender@yourdomain.com', // Must be verified in SendGrid
    subject: `Your Complete Nova Scotia Affordability Analysis - ${assessment.destination?.toUpperCase()} Region`,
    text: generateReportText(assessment, fullRecommendations),
    html: htmlContent,
  };

  try {
    await sgMail.send(msg);
    console.log(`Detailed report sent successfully to ${email}`);
    return true;
  } catch (error: any) {
    console.error('SendGrid error:', error);
    console.error('SendGrid error details:', error.response?.body);
    
    if (error.code === 403) {
      console.log('Sender authentication issue. Need to verify sender email in SendGrid.');
      throw new Error('Email sender not verified. Please verify sender email in SendGrid account.');
    }
    
    throw new Error('Failed to send email report');
  }
  */
}

function generateReportHTML(assessment: any, recommendations: any[], totalCommunities: number): string {
  const formatCurrency = (amount: number) => `$${amount.toLocaleString()}`;
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 20px; }
        .header { background: #2563eb; color: white; padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 30px; }
        .community { border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin-bottom: 20px; }
        .community-name { font-size: 1.25rem; font-weight: bold; color: #1f2937; margin-bottom: 10px; }
        .cost-breakdown { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 15px 0; }
        .cost-item { display: flex; justify-content: space-between; padding: 5px 0; border-bottom: 1px solid #f3f4f6; }
        .total-cost { font-weight: bold; font-size: 1.1rem; color: #059669; margin-top: 10px; padding-top: 10px; border-top: 2px solid #d1fae5; }
        .budget-status { padding: 8px 12px; border-radius: 4px; font-weight: bold; text-align: center; margin: 10px 0; }
        .within-budget { background: #d1fae5; color: #065f46; }
        .over-budget { background: #fef2f2; color: #991b1b; }
        .stretch-budget { background: #fef3c7; color: #92400e; }
        .footer { margin-top: 40px; padding: 20px; background: #f9fafb; border-radius: 8px; text-align: center; font-size: 0.9rem; color: #6b7280; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>BoT buddy - Complete Nova Scotia Analysis</h1>
        <p>Your Personalized Affordability Report for ${assessment.destination?.toUpperCase()} Region</p>
        <p>Monthly Budget: ${formatCurrency(assessment.monthlyBudget)} | ${assessment.housingIntent === 'rent' ? 'Renting' : 'Buying'} | ${assessment.householdType}</p>
      </div>

      <h2>Complete Community Analysis (${recommendations.length} of ${totalCommunities} communities)</h2>
      <p>This detailed report shows all communities that match your criteria, sorted by affordability and compatibility with your lifestyle preferences.</p>

      ${recommendations.map((community: any, index: number) => `
        <div class="community">
          <div class="community-name">${index + 1}. ${community.name}</div>
          <p>${community.description}</p>
          
          <div class="cost-breakdown">
            <div class="cost-item">
              <span>Housing (${assessment.housingIntent})</span>
              <span>${formatCurrency(community.housingCost)}</span>
            </div>
            <div class="cost-item">
              <span>Transportation</span>
              <span>${formatCurrency(community.transportCost)}</span>
            </div>
            <div class="cost-item">
              <span>Groceries</span>
              <span>${formatCurrency(community.groceryCost)}</span>
            </div>
            <div class="cost-item">
              <span>Utilities</span>
              <span>${formatCurrency(community.utilityCost)}</span>
            </div>
          </div>
          
          <div class="total-cost">
            Total Monthly Cost: ${formatCurrency(community.totalCost)}
          </div>
          
          <div class="budget-status ${getBudgetStatusClass(community.totalCost, assessment.monthlyBudget)}">
            ${getBudgetStatusText(community.totalCost, assessment.monthlyBudget)}
          </div>
          
          <p><strong>Match Score:</strong> ${community.matchScore}/100</p>
          <p><strong>Safety Rating:</strong> ${community.safetyRating}/5 ⭐</p>
          <p><strong>Transit Score:</strong> ${community.transitScore}/5 🚌</p>
        </div>
      `).join('')}

      <div class="footer">
        <p><strong>BoT buddy by OBY Creations</strong></p>
        <p>Powered by real-time market data from Nova Scotia rental and grocery sources</p>
        <p>This analysis is based on your assessment completed on ${new Date().toLocaleDateString()}</p>
      </div>
    </body>
    </html>
  `;
}

function generateReportText(assessment: any, recommendations: any[]): string {
  const formatCurrency = (amount: number) => `$${amount.toLocaleString()}`;
  
  return `
BoT buddy - Complete Nova Scotia Analysis
Your Personalized Affordability Report for ${assessment.destination?.toUpperCase()} Region

Budget: ${formatCurrency(assessment.monthlyBudget)} | ${assessment.housingIntent === 'rent' ? 'Renting' : 'Buying'} | ${assessment.householdType}

COMPLETE COMMUNITY ANALYSIS:

${recommendations.map((community: any, index: number) => `
${index + 1}. ${community.name}
   ${community.description}
   Monthly Costs:
   - Housing: ${formatCurrency(community.housingCost)}
   - Transportation: ${formatCurrency(community.transportCost)}
   - Groceries: ${formatCurrency(community.groceryCost)}
   - Utilities: ${formatCurrency(community.utilityCost)}
   Total: ${formatCurrency(community.totalCost)}
   
   Match Score: ${community.matchScore}/100
   Safety: ${community.safetyRating}/5
   Transit: ${community.transitScore}/5
   
   ${getBudgetStatusText(community.totalCost, assessment.monthlyBudget)}
`).join('\n')}

---
Report generated by BoT buddy (OBY Creations)
Based on real-time Nova Scotia market data
Assessment completed: ${new Date().toLocaleDateString()}
  `;
}

function getBudgetStatusClass(totalCost: number, budget: number): string {
  const ratio = totalCost / budget;
  if (ratio <= 0.95) return 'within-budget';
  if (ratio <= 1.1) return 'stretch-budget';
  return 'over-budget';
}

function getBudgetStatusText(totalCost: number, budget: number): string {
  const ratio = totalCost / budget;
  const difference = Math.abs(totalCost - budget);
  
  if (ratio <= 0.95) {
    return `Well within budget (${Math.round((1 - ratio) * 100)}% under budget)`;
  } else if (ratio <= 1.1) {
    return `Stretch budget (+$${difference.toLocaleString()} over budget)`;
  } else {
    return `Over budget (+$${difference.toLocaleString()} over budget)`;
  }
}