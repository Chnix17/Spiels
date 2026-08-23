import { SpielData, QuickSpiel, DeliveryScenario, ExpediteProcess, EDDStatus, EDRCases, ReturnRefundRootCause, RootCauseSpiel, LogisticsRootCause, LogisticsSchedule, OutForDelivery, GeneralRootCause, OrderCancel, ExpediteRootCause, PaymentMethodSpiel } from '@/types/spiels';
import ReturnRefundData from '../spiels-returnrefund-root-cause.json';
import RootCauseSpielsData from '../spiels-root-causespiels.json';
import LogisticsRootCauseData from '../spiels-logistics-root-cause.json';
import GeneralRootCauseData from '../spiels-root-cause.json';
import OrderCancelData from '../spiels-order-cancel.json';
import deliveryData from '../spiels-delivery-follow-up.json';
import quickSpielsData from '../spiels-spiels.json';
import expediteData from '../spiels-expedite-delivery-process.json';
import edrCasesData from '../spiels-cases-for-edrerr.json';
import articlesData from '../spiels-rr-articles.json';

export function extractEDDStatus(solution?: string): EDDStatus {
  if (!solution) return 'unknown';
  const upperSolution = solution.toUpperCase();
  
  if (upperSolution.includes('BEFORE EDD')) return 'before-edd';
  if (upperSolution.includes('DAY OF EDD')) return 'day-of-edd';
  if (upperSolution.includes('AFTER EDD')) return 'after-edd';
  
  return 'unknown';
}

export function generateSuggestionSpiel(scenario: DeliveryScenario): string {
  const { eddStatus, procedure, acknowledgement, orderSituation } = scenario;
  
  if (eddStatus === 'before-edd') {
    return `For orders before EDD: ${procedure || 'Monitor the order status and reassure the customer about normal delivery timeline.'}`;
  }
  
  if (eddStatus === 'day-of-edd') {
    return `On the day of EDD: ${procedure || 'Check if order is out for delivery and provide real-time updates to customer.'}`;
  }
  
  if (eddStatus === 'after-edd') {
    return `For orders beyond EDD: ${procedure || 'Expedite delivery process and assist with refund/return options if needed.'}`;
  }
  
  return acknowledgement || procedure || 'Follow standard customer service protocol.';
}

export function processQuickSpiels(data: any[]): QuickSpiel[] {
  const spiels: QuickSpiel[] = [];
  
  data.forEach((item) => {
    Object.entries(item).forEach(([category, text]) => {
      if (text && typeof text === 'string') {
        spiels.push({ category, text });
      }
    });
  });
  
  return spiels;
}

export function processDeliveryScenarios(data: any[]): DeliveryScenario[] {
  return data
    .filter(item => item && typeof item === 'object')
    .map(item => {
      const eddStatus = extractEDDStatus(item.SOLUTION);
      const scenario: DeliveryScenario = {
        scenario: item.SCENARIO,
        reasonCode: item['REASON CODE'],
        problem: item.PROBLEM,
        rootCause: item['ROOT CAUSE'],
        kbArticle: item['KB/ARTICLE'],
        solution: item.SOLUTION,
        orderSituation: item['ORDER SITUATION'],
        procedure: item.PROCEDURE,
        acknowledgement: item.ACKNOWLEDGEMENT,
        reasonCode1: item['REASON CODE_1'],
        eddStatus,
        suggestionSpiel: generateSuggestionSpiel({
          ...item,
          eddStatus,
          procedure: item.PROCEDURE,
          acknowledgement: item.ACKNOWLEDGEMENT
        })
      };
      return scenario;
    });
}

export function processExpediteProcesses(data: any[]): ExpediteProcess[] {
  return data
    .filter(item => item && typeof item === 'object')
    .map(item => ({
      scenario: item.SCENARIO,
      background: item.BACKGROUND,
      solution: item.SOLUTION,
      link: item.LINK,
      kbArticle: item['KB/ARTICLE'],
      procedure: item.PROCEDURE,
      reasonCode: item['REASON CODE'],
      additionalInfo: item['__EMPTY'] || item['__EMPTY_1'] || item['__EMPTY_2']
    }))
    .filter(item => item.scenario || item.reasonCode || item.procedure);
}

export function processEDRCases(data: any[]): EDRCases[] {
  if (!data || !Array.isArray(data)) return [];
  
  return data
    .filter(item => item && typeof item === 'object')
    .map(item => ({
      beforeEDD: item['Before EDD with no movement for 3-7 days'],
      dayOfEDD: item['Day of EDD but not yet out for delivery']
    }))
    .filter(item => item.beforeEDD || item.dayOfEDD);
}

export function processReturnRefundRootCause(data: any[]): ReturnRefundRootCause[] {
  if (!data || !Array.isArray(data)) return [];
  
  return data
    .filter(item => item && typeof item === 'object')
    .map(item => {
      const keys = Object.keys(item);
      
      // Find the root cause/title key
      const titleKey = keys.find(k => k === 'SHOPEEPAY NOT ACTIVATED' || k.startsWith('SHOPEEPAY') || k === 'No worries po, if ever your ShopeePay is not yet activated, we also have the option to credit the refund to your preferred payment method once it\'s tagged as accepted.');
      
      // Find the main spiel key
      const spielKey = keys.find(k => k.includes('No worries') || k.includes('po, if ever') || k.startsWith('UPDATE') || k.startsWith('2 DAYS') || k.startsWith('DEAD END') || k.startsWith('OFFER') || k.startsWith('REPICK') || k.startsWith('VOUCHER') || k.startsWith('TRANSFER') || k.startsWith('REFUND PAID') || k.startsWith('DISCUSS') || k.startsWith('ASSURANCE') || k.startsWith('Thank you') || k.startsWith('PROCESSING') || k.startsWith('Beyond') || k.startsWith('Within'));
      
      // Extract payment methods and their spiels
      const paymentMethods: PaymentMethodSpiel[] = [];
      let defaultPaymentMethod: string | undefined;
      let defaultRefundSpiel: string | undefined;
      
      console.log('Processing item keys:', keys);
      
      // Look for payment method patterns
      keys.forEach(key => {
        const value = item[key];
        if (!value || typeof value !== 'string') return;
        
        console.log(`Checking key: "${key}", value: "${value}"`);
        
        // Check if this is a payment method key (like "Cash-on-delivery (COD)", "Credit Card/Debit Card", etc.)
        if (key.includes('Cash-on-delivery') || key.includes('Credit Card') || key.includes('ShopeePay') || key.includes('SeaBank') || key.includes('SPayLater') || key.includes('Other Payment')) {
          console.log(`Found payment method: ${key} with spiel: ${value}`);
          paymentMethods.push({
            paymentMethod: key,
            refundSpiel: value
          });
        }
        
        // Check if this is a payment method indicator
        if (key === 'Payment method ===>>>' || key.includes('Payment method')) {
          // This might be the payment method name itself
          if (!defaultPaymentMethod) {
            defaultPaymentMethod = value;
          }
          // Also check if the value contains the refund spiel directly
          if (value.includes('refund') && (value.includes('24 to 48 hours') || value.includes('4 to 7 business days') || value.includes('5 to 45 business days'))) {
            defaultRefundSpiel = value;
          }
        }
      });
      
      console.log('Payment methods extracted:', paymentMethods);
      
      return {
        shopeePayNotActivated: titleKey ? item[titleKey] : undefined,
        rootCause: titleKey ? item[titleKey] : undefined,
        spiel: spielKey ? item[spielKey] : undefined,
        paymentMethods: paymentMethods.length > 0 ? paymentMethods : undefined,
        defaultPaymentMethod,
        defaultRefundSpiel
      };
    })
    .filter(item => item.shopeePayNotActivated || item.spiel || item.rootCause);
}

export function getRefundSpielForPaymentMethod(rootCauseData: ReturnRefundRootCause[], selectedPaymentMethod: string): string | null {
  if (!selectedPaymentMethod) return null;
  
  for (const item of rootCauseData) {
    if (item.paymentMethods && item.paymentMethods.length > 0) {
      // Find matching payment method (case-insensitive partial match)
      const matchingPayment = item.paymentMethods.find(pm => 
        pm.paymentMethod.toLowerCase().includes(selectedPaymentMethod.toLowerCase()) ||
        selectedPaymentMethod.toLowerCase().includes(pm.paymentMethod.toLowerCase())
      );
      
      if (matchingPayment) {
        return matchingPayment.refundSpiel;
      }
    }
    
    // Check default payment method if no match found
    if (item.defaultPaymentMethod && item.defaultRefundSpiel) {
      if (item.defaultPaymentMethod.toLowerCase().includes(selectedPaymentMethod.toLowerCase()) ||
          selectedPaymentMethod.toLowerCase().includes(item.defaultPaymentMethod.toLowerCase())) {
        return item.defaultRefundSpiel;
      }
    }
  }
  
  return null;
}

export function getAvailablePaymentMethods(rootCauseData: ReturnRefundRootCause[]): string[] {
  const paymentMethods = new Set<string>();
  
  rootCauseData.forEach(item => {
    if (item.paymentMethods) {
      item.paymentMethods.forEach(pm => {
        if (pm.paymentMethod) {
          paymentMethods.add(pm.paymentMethod);
        }
      });
    }
    
    if (item.defaultPaymentMethod) {
      paymentMethods.add(item.defaultPaymentMethod);
    }
  });
  
  return Array.from(paymentMethods).sort();
}

export function processRootCauseSpiels(data: any[]): RootCauseSpiel[] {
  if (!data || !Array.isArray(data)) return [];
  
  return data
    .filter(item => item && typeof item === 'object')
    .map(item => {
      const keys = Object.keys(item);
      const categoryKey = keys.find(k => k === ' ' || k === '__EMPTY');
      const apologyKey = keys.find(k => k.includes('apologize') || k.includes('intention'));
      const empathyKey = keys.find(k => k.includes('disappointment') || k.includes('empathy'));
      const scheduleKey = keys.find(k => k.includes('__EMPTY_5') || k.includes('schedule'));
      const linkKey = keys.find(k => k.includes('__EMPTY_6') || k.includes('LINK'));
      const articleKey = keys.find(k => k.includes('__EMPTY_7') || k.includes('article'));
      
      return {
        category: categoryKey ? item[categoryKey] : undefined,
        apologySpiel: apologyKey ? item[apologyKey] : undefined,
        empathySpiel: empathyKey ? item[empathyKey] : undefined,
        courierInfo: categoryKey ? item[categoryKey] : undefined,
        deliverySchedule: scheduleKey ? item[scheduleKey] : undefined,
        helpCenterLink: linkKey ? item[linkKey] : undefined,
        helpCenterArticle: articleKey ? item[articleKey] : undefined
      };
    })
    .filter(item => item.category || item.apologySpiel || item.empathySpiel);
}

export function processLogisticsRootCause(data: any[]): LogisticsRootCause[] {
  if (!data || !Array.isArray(data)) return [];
  
  return data
    .filter(item => item && typeof item === 'object')
    .map(item => ({
      title: item['__EMPTY'],
      spiel: item['08-23-2026'],
      scenario: item['\\'],
      caseToProcess: item['CASES TO PROCESS'],
      issue: item['ISSUE'],
      additionalInfo: item['__EMPTY_1'] || item['__EMPTY_4']
    }))
    .filter(item => item.title || item.spiel || item.scenario);
}

export function processLogisticsSchedule(data: any[]): LogisticsSchedule[] {
  if (!data || !Array.isArray(data)) return [];
  
  return data
    .filter(item => item && typeof item === 'object')
    .map(item => {
      // Extract courier from __EMPTY key
      const courier = item['__EMPTY'];
      // Extract spiel from 08-23-2026 key
      const spiel = item['08-23-2026'];
      // Extract schedule from __EMPTY_4 key
      const deliverySchedule = item['__EMPTY_4'];
      // Extract help center link from __EMPTY_6 key
      const helpCenterLink = item['__EMPTY_6'];
      // Extract help center article from __EMPTY_7 key
      const helpCenterArticle = item['__EMPTY_7'];
      
      return {
        courier: courier && typeof courier === 'string' ? courier : undefined,
        spiel: spiel && typeof spiel === 'string' ? spiel : undefined,
        deliverySchedule: deliverySchedule && typeof deliverySchedule === 'string' ? deliverySchedule : undefined,
        helpCenterLink: helpCenterLink && typeof helpCenterLink === 'string' ? helpCenterLink : undefined,
        helpCenterArticle: helpCenterArticle && typeof helpCenterArticle === 'string' ? helpCenterArticle : undefined
      };
    })
    .filter(item => item.courier && (item.courier.includes('Express') || item.courier.includes('Logistics') || item.courier.includes('WSI') || item.courier.includes('2GO') || item.courier.includes('YTO') || item.courier.includes('XDE')));
}

export function processOutForDelivery(data: any[]): OutForDelivery[] {
  if (!data || !Array.isArray(data)) return [];
  
  return data
    .filter(item => item && typeof item === 'object')
    .map(item => {
      // Extract courier from __EMPTY key
      const courier = item['__EMPTY'];
      // Extract spiel from 08-23-2026 key
      const spiel = item['08-23-2026'];
      // Extract schedule from __EMPTY_4 key
      const deliverySchedule = item['__EMPTY_4'];
      // Extract additional info from other keys
      const additionalInfo = item['__EMPTY_1'] || item['__EMPTY_5'];
      
      return {
        courier: courier && typeof courier === 'string' ? courier : undefined,
        spiel: spiel && typeof spiel === 'string' ? spiel : undefined,
        deliverySchedule: deliverySchedule && typeof deliverySchedule === 'string' ? deliverySchedule : undefined,
        additionalInfo: additionalInfo && typeof additionalInfo === 'string' ? additionalInfo : undefined
      };
    })
    .filter(item => item.courier && (item.courier.includes('Express') || item.courier.includes('Logistics') || item.courier.includes('WSI') || item.courier.includes('2GO') || item.courier.includes('YTO') || item.courier.includes('XDE')));
}

export function processGeneralRootCause(data: any[]): GeneralRootCause[] {
  if (!data || !Array.isArray(data)) return [];
  
  return data
    .filter(item => item && typeof item === 'object')
    .map(item => ({
      title: item['TITLE'],
      description: item['DESCRIPTION'],
      helpCenterLink: item['HELP CENTER LINK'],
      additionalInfo: item['__EMPTY'] || item['__EMPTY_2'] || item['__EMPTY_3']
    }))
    .filter(item => item.title || item.description);
}

export function processOrderCancel(data: any[]): OrderCancel[] {
  if (!data || !Array.isArray(data)) return [];
  
  return data
    .filter(item => item && typeof item === 'object')
    .map(item => ({
      scenario: item['__EMPTY'],
      condition: item['CB Orders (not yet in PH)'],
      spiel: item['__EMPTY'] || item['__EMPTY_1'] || item['__EMPTY_2'],
      procedure: item['CB Orders (not yet in PH)'],
      eligibility: item['__EMPTY_7'],
      refundInfo: item['__EMPTY_2'] || item['__EMPTY_1']
    }))
    .filter(item => item.scenario || item.spiel || item.procedure);
}

export function processExpediteRootCause(): ExpediteRootCause[] {
  // Process logistics data to create expedite root cause entries
  const locationMap = new Map<string, ExpediteRootCause>();
  
  LogisticsRootCauseData.forEach((item: any) => {
    const locationName = item['__EMPTY'];
    if (!locationName || typeof locationName !== 'string') return;
    
    // Skip non-courier entries (these are other spiels like "THANK", "APOLOGIZE", etc.)
    if (!locationName.includes('Express') && !locationName.includes('WSI') && !locationName.includes('2GO') && !locationName.includes('XDE') && !locationName.includes('YTO')) {
      return;
    }
    
    // Get the base location name (remove any EDD suffix)
    let baseLocation = locationName.replace(/\s*-\s*(Beyond|Day of)\s*EDD$/i, '').trim();
    
    // Get the spiel text (use the date field as it contains the actual spiel)
    const spielText = item['08-23-2026'] || item['__EMPTY_1'] || item['__EMPTY_2'] || '';
    
    if (!locationMap.has(baseLocation)) {
      locationMap.set(baseLocation, {
        location: baseLocation,
        currentStatus: 'Out for delivery',
        beforeEDDSpiel: '',
        dayOfEDDSpiel: '',
        afterEDDSpiel: ''
      });
    }
    
    const locationEntry = locationMap.get(baseLocation)!;
    
    // Determine which EDD status this entry represents based on the original location name
    if (locationName.toLowerCase().includes('beyond edd')) {
      locationEntry.afterEDDSpiel = spielText;
    } else if (locationName.toLowerCase().includes('day of edd')) {
      locationEntry.dayOfEDDSpiel = spielText;
    } else {
      // Default entry (no EDD suffix) - treat as "within" EDD
      locationEntry.beforeEDDSpiel = spielText;
    }
  });
  
  return Array.from(locationMap.values());
}

export function getSpielData(): SpielData {
  return {
    quickSpiels: processQuickSpiels(quickSpielsData),
    deliveryScenarios: processDeliveryScenarios(deliveryData),
    expediteProcesses: processExpediteProcesses(expediteData),
    edrCases: processEDRCases(edrCasesData),
    rrArticles: articlesData.map((item: any) => item['Article no.'] || item).filter(Boolean),
    returnRefundRootCause: processReturnRefundRootCause(ReturnRefundData),
    rootCauseSpiels: processRootCauseSpiels(RootCauseSpielsData),
    logisticsRootCause: processLogisticsRootCause(LogisticsRootCauseData),
    logisticsSchedule: processLogisticsSchedule(LogisticsRootCauseData),
    outForDelivery: processOutForDelivery(LogisticsRootCauseData),
    generalRootCause: processGeneralRootCause(GeneralRootCauseData),
    orderCancel: processOrderCancel(OrderCancelData),
    expediteRootCause: processExpediteRootCause()
  };
}
