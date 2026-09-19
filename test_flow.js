const http = require('http');

const request = (options, postData) => {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, data });
        }
      });
    });

    req.on('error', (e) => reject(e));

    if (postData) {
      req.write(postData);
    }
    req.end();
  });
};

const testFlow = async () => {
  try {
    console.log('1. Testing Login...');
    const loginData = JSON.stringify({ userId: 'admin@apex.com', password: 'password123' });
    const loginRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(loginData)
      }
    }, loginData);

    console.log('Login Status:', loginRes.status);
    if (loginRes.status !== 200) {
      console.error('Login Failed:', loginRes.data);
      return;
    }
    
    const token = loginRes.data.token;
    console.log('Login Success! Token received.');

    console.log('\n2. Testing GET /api/auth/me...');
    const meRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/me',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    console.log('Me Status:', meRes.status);
    console.log('Me Data:', meRes.data.email, 'Role:', meRes.data.role);

    console.log('\n3. Testing GET /api/employees...');
    const empRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/employees',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    console.log('Employees Status:', empRes.status);
    console.log(`Employees Data: Retrieved ${empRes.data.length || 0} employees.`);
    
    console.log('\nFLOW TEST COMPLETED SUCCESSFULLY.');

  } catch (error) {
    console.error('Error during flow test:', error);
  }
};

testFlow();
