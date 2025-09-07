
// ===== content.js =====
// This script runs on every webpage and extracts relevant data
// Same principle Ed needs for his label printing

function extractPageData() {
  const data = {
    url: window.location.href,
    title: document.title,
    timestamp: new Date().toISOString(),
    extracted: {}
  };

  // Try to extract product/purchase information
  // This works on many e-commerce sites
  
  // Common product title selectors
  const titleSelectors = [
    'h1[data-automation-id="product-title"]', // Best Buy
    '#productTitle', // Amazon
    '.product-title', // Generic
    'h1.product-name',
    '[data-testid="product-title"]',
    '.pdp-product-name'
  ];
  
  // Common price selectors
  const priceSelectors = [
    '.price-current',
    '.a-price-whole',
    '.price',
    '[data-testid="price"]',
    '.current-price',
    '.sale-price'
  ];

  // Extract product title
  for (const selector of titleSelectors) {
    const element = document.querySelector(selector);
    if (element && element.textContent.trim()) {
      data.extracted.productTitle = element.textContent.trim();
      break;
    }
  }

  // Extract price
  for (const selector of priceSelectors) {
    const element = document.querySelector(selector);
    if (element && element.textContent.trim()) {
      data.extracted.price = element.textContent.trim();
      break;
    }
  }

  // Extract any visible text that looks like prices
  if (!data.extracted.price) {
    const priceRegex = /\$[\d,]+\.?\d*/g;
    const bodyText = document.body.textContent;
    const priceMatches = bodyText.match(priceRegex);
    if (priceMatches && priceMatches.length > 0) {
      data.extracted.price = priceMatches[0];
    }
  }

  // Extract other useful info
  data.extracted.siteName = extractSiteName();
  data.extracted.description = extractDescription();
  
  return data;
}

function extractSiteName() {
  return window.location.hostname.replace('www.', '');
}

function extractDescription() {
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    return metaDesc.getAttribute('content').substring(0, 100) + '...';
  }
  return 'No description available';
}

// Listen for messages from the popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'extractData') {
    const pageData = extractPageData();
    sendResponse(pageData);
  }
});