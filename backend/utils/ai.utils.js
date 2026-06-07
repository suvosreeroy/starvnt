/**
 * AI Mock Utility
 * Simulates AI-powered features (swap with real OpenAI/Anthropic calls in production)
 */

/**
 * Generate an AI summary of an inquiry message
 * In production, replace with: OpenAI GPT-4 / Claude API call
 */
const generateInquirySummary = (inquiry) => {
  const { clientName, eventType, eventDate, guestCount, budget, message } = inquiry;

  const dateStr = eventDate
    ? new Date(eventDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : 'unspecified date';

  const budgetStr = budget?.amount ? `$${budget.amount.toLocaleString()}` : 'unspecified budget';

  // Keyword detection for service hints
  const messageLower = message.toLowerCase();
  const mentions = {
    outdoor: messageLower.includes('outdoor') || messageLower.includes('garden'),
    indoor: messageLower.includes('indoor') || messageLower.includes('hall'),
    urgent: messageLower.includes('urgent') || messageLower.includes('asap'),
    flexible: messageLower.includes('flexible') || messageLower.includes('negotiate'),
  };

  const hints = [];
  if (mentions.outdoor) hints.push('outdoor venue preference');
  if (mentions.indoor) hints.push('indoor venue preference');
  if (mentions.urgent) hints.push('urgent timeline');
  if (mentions.flexible) hints.push('flexible on pricing');

  const hintStr = hints.length > 0 ? ` Client notes: ${hints.join(', ')}.` : '';

  return `${clientName} is inquiring for a ${eventType} event on ${dateStr} with approximately ${guestCount || 'unknown'} guests and a budget of ${budgetStr}.${hintStr} Priority: ${budget?.amount > 2000 ? 'High' : 'Standard'}.`;
};

/**
 * Generate vendor recommendations based on category and ratings
 * In production, use vector similarity / ML model
 */
const getVendorRecommendations = (vendors, targetCategory, excludeId) => {
  return vendors
    .filter((v) => v.category === targetCategory && v._id.toString() !== excludeId?.toString())
    .sort((a, b) => b.rating.average - a.rating.average)
    .slice(0, 3)
    .map((v) => ({
      id: v._id,
      companyName: v.companyName,
      category: v.category,
      rating: v.rating.average,
      startingPrice: v.pricing?.startingPrice || 0,
      matchScore: Math.floor(75 + Math.random() * 20), // Simulated match score
    }));
};

module.exports = { generateInquirySummary, getVendorRecommendations };
