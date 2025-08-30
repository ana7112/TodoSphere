const axios = require('axios');

const baseURL = 'http://localhost:5000/api';
let authToken = '';

// Test user data
const testUser = {
  username: 'testuser',
  email: 'test@example.com',
  password: 'password123'
};

// Test registration
async function testRegistration() {
  try {
    const response = await axios.post(`${baseURL}/auth/registration`, testUser);
    console.log('✅ Registration Test:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Registration Test Failed:', error.response?.data || error.message);
  }
}

// Test login
async function testLogin() {
  try {
    const response = await axios.post(`${baseURL}/auth/login`, {
      email: testUser.email,
      password: testUser.password
    });
    console.log('✅ Login Test:', response.data);
    authToken = response.data.token;
    return response.data;
  } catch (error) {
    console.error('❌ Login Test Failed:', error.response?.data || error.message);
  }
}

// Run tests
async function runTests() {
  console.log('🚀 Starting Tests...');
  await testRegistration();
  await testLogin();
}

runTests();
