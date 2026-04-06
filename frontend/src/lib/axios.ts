/**
 * axios.ts - axios configuration
 */
import axios from 'axios'

// Configure axios base URL from Vite environment variable.
// - During development we will default to http://localhost:5000
// - In production set VITE_API_URL to your API origin (e.g. https://api.example.com)
const VITE_API_URL = import.meta.env.VITE_API_URL as string | undefined
const MODE = import.meta.env.MODE

const defaultDev = 'http://localhost:5000'
const base = VITE_API_URL ?? (MODE === 'development' ? defaultDev : '')

if (base) {
  axios.defaults.baseURL = base
}

export default axios
