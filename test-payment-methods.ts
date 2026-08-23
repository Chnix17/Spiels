// Test file to verify payment method functionality
import { getSpielData, getRefundSpielForPaymentMethod, getAvailablePaymentMethods } from './lib/data';

function testPaymentMethods() {
  console.log('Testing Payment Method Functionality...\n');
  
  const spielData = getSpielData();
  const returnRefundData = spielData.returnRefundRootCause;
  
  console.log('Total Return/Refund Root Cause entries:', returnRefundData.length);
  
  // Test 1: Check if payment methods are extracted
  console.log('\n--- Test 1: Payment Method Extraction ---');
  returnRefundData.forEach((item, index) => {
    if (item.paymentMethods && item.paymentMethods.length > 0) {
      console.log(`Entry ${index + 1}:`);
      console.log('  Root Cause:', item.rootCause);
      console.log('  Payment Methods:', item.paymentMethods.map(pm => pm.paymentMethod));
      console.log('  Sample Spiel:', item.paymentMethods[0].refundSpiel?.substring(0, 100) + '...');
    }
  });
  
  // Test 2: Get all available payment methods
  console.log('\n--- Test 2: Available Payment Methods ---');
  const availableMethods = getAvailablePaymentMethods(returnRefundData);
  console.log('Available Payment Methods:', availableMethods);
  
  // Test 3: Test specific payment method lookups
  console.log('\n--- Test 3: Payment Method Lookup ---');
  const testMethods = ['Cash-on-delivery', 'Credit Card', 'ShopeePay', 'SeaBank', 'SPayLater'];
  
  testMethods.forEach(method => {
    const spiel = getRefundSpielForPaymentMethod(returnRefundData, method);
    if (spiel) {
      console.log(`\n${method}:`);
      console.log('  Found:', spiel.substring(0, 150) + '...');
    } else {
      console.log(`\n${method}: Not found`);
    }
  });
  
  console.log('\n--- Test Complete ---');
}

// Run the test
testPaymentMethods();