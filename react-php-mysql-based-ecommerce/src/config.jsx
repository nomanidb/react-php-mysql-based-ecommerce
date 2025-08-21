// Dynamic API URL configuration
const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

const API_URL = isDevelopment 
  ? 'http://localhost/React/react-php-mysql-based-ecommerce/react-php-mysql-based-ecommerce/API/'
  : `${window.location.protocol}//${window.location.host}/React/react-php-mysql-based-ecommerce/react-php-mysql-based-ecommerce/API/`;

export default API_URL;