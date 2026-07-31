import axios from 'axios';
import { getStorage } from '../../utils/Storage';

export async function testRateLimit() {
  console.log(1111111111111);

  const baseURL = 'http://localhost:3000/rentora';
  const totalRequests = 25;
  const results = [];

  console.log(`🚀 Starting ${totalRequests} requests...`);
  console.log('⏰ Timestamp:', new Date().toISOString());

  // Get auth token if needed
  let token = getStorage("token");

  const startTime = Date.now();

  for (let i = 0; i < totalRequests; i++) {
    try {
      const response = await axios.post(
        `${baseURL}/stores/get`,
        { limit: 8 },
        {
          headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` })
          }
        }
      );

      results.push({
        request: i + 1,
        status: response.status,
        success: true,
        message: 'Success',
        time: new Date().toISOString(),
        headers: {
          limit: response.headers['x-ratelimit-limit'],
          remaining: response.headers['x-ratelimit-remaining'],
          reset: response.headers['x-ratelimit-reset']
        }
      });

      console.log(`✅ Request ${i + 1}: ${response.status}`);

    } catch (error) {
      const status = error.response?.status || 500;
      const message = error.response?.data?.message || error.message;

      results.push({
        request: i + 1,
        status: status,
        success: false,
        message: message,
        time: new Date().toISOString(),
        headers: error.response?.headers || {}
      });

      console.log(`❌ Request ${i + 1}: ${status} - ${message}`);
    }
  }

  const endTime = Date.now();
  const duration = (endTime - startTime) / 1000;

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(50));
  console.log(`Total Requests: ${totalRequests}`);
  console.log(`Duration: ${duration.toFixed(2)} seconds`);
  console.log(`Requests/second: ${(totalRequests / duration).toFixed(2)}`);

  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  const rateLimited = results.filter(r => r.status === 429).length;

  console.log(`\n✅ Successful: ${successful}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`🚫 Rate Limited (429): ${rateLimited}`);

  // Show rate limit headers from successful requests
  const successfulWithHeaders = results.filter(r => r.success && r.headers);
  if (successfulWithHeaders.length > 0) {
    console.log('\n📋 Rate Limit Headers (last successful request):');
    const lastSuccess = successfulWithHeaders[successfulWithHeaders.length - 1];
    console.log(`  - X-RateLimit-Limit: ${lastSuccess.headers.limit}`);
    console.log(`  - X-RateLimit-Remaining: ${lastSuccess.headers.remaining}`);
    console.log(`  - X-RateLimit-Reset: ${lastSuccess.headers.reset}`);
  }

  // Show failed requests
  if (failed > 0) {
    console.log('\n❌ Failed Requests:');
    results.filter(r => !r.success).forEach(r => {
      console.log(`  #${r.request}: ${r.status} - ${r.message}`);
    });
  }

  console.log('\n' + '='.repeat(50));
}

