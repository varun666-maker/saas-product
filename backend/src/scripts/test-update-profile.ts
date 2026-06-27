async function main() {
  console.log('Sending test PUT request to profile...');
  try {
    const res = await fetch('http://localhost:5000/api/customers/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer mock_customer_token'
      },
      body: JSON.stringify({ name: 'Alice Smith Test' })
    });
    
    console.log('Status Code:', res.status);
    const text = await res.text();
    console.log('Response Body:', text);
  } catch (err) {
    console.error('Fetch error:', err);
  }
}

main();
