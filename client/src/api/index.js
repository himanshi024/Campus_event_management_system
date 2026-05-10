import axios from 'axios';

// Create an Axios instance that points to our Node.js backend
const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// We can add an interceptor here later to automatically attach JWT tokens!
//just attaches JWT tokens if available otherwise passes as it is.
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

// without interceptor
// axios.get("/profile", {
//   headers: {
//     Authorization: `Bearer ${token}`
//   }
// });

export default API;
